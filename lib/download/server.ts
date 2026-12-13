import { spawn } from "node:child_process";
import { createReadStream } from "node:fs";
import { mkdtemp, readdir, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import {
  detectPlatform,
  type Capabilities,
  type MediaInfo,
  type OutputFormat,
  type Platform,
} from "./types";

const MAX_STDOUT = 16 * 1024 * 1024;
const MAX_PAGE = 1_000_000;
const MAX_FILE = 2 * 1024 * 1024 * 1024;
const INFO_TIMEOUT = 120_000;
const DOWNLOAD_TIMEOUT = 10 * 60_000;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

type Run = { code: number | null; stdout: string; stderr: string };

// The binary lives in PATH, a pinned env var, or the per-user WinGet shim folder.
function ytDlpCandidates(): string[] {
  const pinned = process.env.YT_DLP_PATH?.trim();
  const list = pinned ? [pinned] : [];
  if (process.platform === "win32") {
    list.push("yt-dlp.exe", "yt-dlp");
    const local = process.env.LOCALAPPDATA;
    if (local) list.push(path.join(local, "Microsoft", "WinGet", "Links", "yt-dlp.exe"));
  } else {
    list.push("yt-dlp", "/usr/local/bin/yt-dlp", "/opt/homebrew/bin/yt-dlp");
  }
  return list;
}

function ffmpegCandidates(): string[] {
  const pinned = process.env.FFMPEG_PATH?.trim();
  const list = pinned ? [pinned] : [];
  if (process.platform === "win32") {
    list.push("ffmpeg.exe", "ffmpeg");
    const local = process.env.LOCALAPPDATA;
    if (local) list.push(path.join(local, "Microsoft", "WinGet", "Links", "ffmpeg.exe"));
  } else {
    list.push("ffmpeg", "/usr/local/bin/ffmpeg", "/opt/homebrew/bin/ffmpeg", "/usr/bin/ffmpeg");
  }
  return list;
}

function run(command: string, args: string[], timeoutMs: number): Promise<Run> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { windowsHide: true });
    let stdout = "";
    let stderr = "";
    let killedForSize = false;

    const timer = setTimeout(() => {
      killedForSize = false;
      child.kill("SIGKILL");
    }, timeoutMs);

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => {
      if (stdout.length + chunk.length > MAX_STDOUT) {
        killedForSize = true;
        child.kill("SIGKILL");
        return;
      }
      stdout += chunk;
    });
    child.stderr.on("data", (chunk: string) => {
      if (stderr.length < 64_000) stderr += chunk;
    });

    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (killedForSize) {
        reject(new Error("The source sent too much data. The link was dropped."));
        return;
      }
      resolve({ code, stdout, stderr: stderr.replace(/\x1b\[[0-9;]*m/g, "") });
    });
  });
}

async function works(command: string, args: string[]): Promise<boolean> {
  try {
    const result = await run(command, args, 15_000);
    return result.code === 0;
  } catch {
    return false;
  }
}

let ytDlpPath: string | null | undefined;
let ffmpegPath: string | null | undefined;
let jsRuntime: string | null | undefined;

async function findYtDlp(): Promise<string | null> {
  if (ytDlpPath !== undefined) return ytDlpPath;
  for (const candidate of ytDlpCandidates()) {
    if (await works(candidate, ["--version"])) {
      ytDlpPath = candidate;
      return candidate;
    }
  }
  ytDlpPath = null;
  return null;
}

// YouTube signs its media URLs with a JS challenge. yt-dlp needs a JS runtime to solve it.
async function findJsRuntime(): Promise<string | null> {
  if (jsRuntime !== undefined) return jsRuntime;
  const pinned = process.env.YT_DLP_JS_RUNTIME?.trim();
  const names = pinned ? [pinned] : ["node", "deno", "bun"];
  for (const name of names) {
    if (await works(name, ["--version"])) {
      jsRuntime = name;
      return name;
    }
  }
  jsRuntime = null;
  return null;
}

export async function ytDlpBinary(): Promise<string | null> {
  return findYtDlp();
}

export async function ffmpegBinary(): Promise<string | null> {
  return findFfmpeg();
}

export async function jsRuntimeBinary(): Promise<string | null> {
  return findJsRuntime();
}

async function findFfmpeg(): Promise<string | null> {
  if (ffmpegPath !== undefined) return ffmpegPath;
  for (const candidate of ffmpegCandidates()) {
    if (await works(candidate, ["-version"])) {
      ffmpegPath = candidate;
      return candidate;
    }
  }
  ffmpegPath = null;
  return null;
}

export async function capabilities(): Promise<Capabilities> {
  const binary = await findYtDlp();
  const encoder = await findFfmpeg();
  let version = "";
  if (binary) {
    try {
      const result = await run(binary, ["--version"], 15_000);
      version = result.stdout.trim().split("\n")[0] ?? "";
    } catch {
      version = "";
    }
  }
  return { ytDlp: Boolean(binary), ytDlpVersion: version, ffmpeg: Boolean(encoder) };
}

function errorLine(stderr: string, fallback: string): string {
  const match = stderr.match(/^ERROR:\s*(.+)$/m);
  const text = (match?.[1] ?? stderr).trim();
  if (!text) return fallback;
  return text.split("\n")[0].slice(0, 300);
}

function decodeEntities(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

// Spotify serves DRM-protected audio, so the track is matched on YouTube by name.
// The embed page carries the track title and artist as plain JSON.
type Resolved = { target: string; title: string; artist: string };

async function spotifySearch(target: URL): Promise<Resolved> {
  let resolved = target;
  if (target.hostname.endsWith("spotify.link")) {
    try {
      const short = await fetch(target, {
        headers: { "user-agent": USER_AGENT },
        redirect: "follow",
        signal: AbortSignal.timeout(15_000),
      });
      void short.body?.cancel();
      resolved = new URL(short.url);
    } catch {
      resolved = target;
    }
  }

  const path = resolved.pathname.match(/\/(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/);
  const kind = path?.[1] ?? "track";
  const id = path?.[2] ?? "";

  let title = "";
  let artist = "";

  if (id) {
    try {
      const response = await fetch(`https://open.spotify.com/embed/${kind}/${id}`, {
        headers: { "user-agent": USER_AGENT },
        signal: AbortSignal.timeout(15_000),
      });
      if (response.ok) {
        const html = (await response.text()).slice(0, MAX_PAGE);
        title = decodeEntities(html.match(/"title":"([^"]+)"/)?.[1] ?? "");
        artist = decodeEntities(html.match(/"artists":\[\{"name":"([^"]+)"/)?.[1] ?? "");
      }
    } catch {
      title = "";
    }
  }

  if (!title) {
    try {
      const response = await fetch(
        `https://open.spotify.com/oembed?url=${encodeURIComponent(target.toString())}`,
        { headers: { "user-agent": USER_AGENT }, signal: AbortSignal.timeout(15_000) },
      );
      if (response.ok) {
        const data = (await response.json()) as { title?: unknown };
        if (typeof data.title === "string") title = decodeEntities(data.title);
      }
    } catch {
      title = "";
    }
  }

  title = title.replace(/\s*-\s*song and lyrics by.*$/i, "").trim();
  if (!title) {
    throw new Error("This Spotify link could not be read. Copy the track name and search YouTube.");
  }

  const query = `${title} ${artist} audio`.replace(/\s+/g, " ").trim();
  return { target: `ytsearch1:${query.slice(0, 180)}`, title, artist };
}

async function resolveTarget(url: URL, platform: Platform): Promise<Resolved> {
  if (platform === "spotify") return spotifySearch(url);
  return { target: url.toString(), title: "", artist: "" };
}

type RawInfo = {
  title?: unknown;
  uploader?: unknown;
  channel?: unknown;
  duration?: unknown;
  thumbnail?: unknown;
  webpage_url?: unknown;
  is_live?: unknown;
  live_status?: unknown;
  vcodec?: unknown;
};

export async function fetchInfo(input: string): Promise<MediaInfo> {
  const match = detectPlatform(input);
  if (!match) {
    throw new Error("Use a YouTube, SoundCloud, TikTok or Spotify link.");
  }

  const binary = await findYtDlp();
  if (!binary) {
    throw new Error("yt-dlp is not installed on this machine. See the install line below.");
  }

  const resolved = await resolveTarget(match.url, match.platform);
  const args = ["--no-playlist", "--no-warnings", "--skip-download", "--dump-single-json", "--", resolved.target];

  let result: Run;
  try {
    result = await run(binary, args, INFO_TIMEOUT);
  } catch (cause) {
    throw new Error(
      cause instanceof Error && cause.message.includes("too much data")
        ? cause.message
        : "yt-dlp could not start. Check the install line below.",
    );
  }

  if (result.code !== 0) {
    throw new Error(errorLine(result.stderr, "The link could not be read."));
  }

  // A Spotify link resolves to a YouTube search, which has no metadata of its own.
  if (resolved.title) {
    return {
      platform: match.platform,
      title: resolved.title,
      uploader: resolved.artist,
      duration: 0,
      thumbnail: "",
      webpageUrl: match.url.toString(),
      live: false,
      audioOnly: true,
    };
  }

  let parsed: RawInfo;
  try {
    parsed = JSON.parse(result.stdout) as RawInfo;
  } catch {
    throw new Error("The site returned data that could not be read.");
  }

  const title = typeof parsed.title === "string" && parsed.title.trim() ? parsed.title.trim() : "Untitled";
  const uploader =
    typeof parsed.uploader === "string"
      ? parsed.uploader
      : typeof parsed.channel === "string"
        ? parsed.channel
        : "";

  return {
    platform: match.platform,
    title,
    uploader,
    duration: typeof parsed.duration === "number" ? parsed.duration : 0,
    thumbnail: typeof parsed.thumbnail === "string" ? parsed.thumbnail : "",
    webpageUrl: typeof parsed.webpage_url === "string" ? parsed.webpage_url : match.url.toString(),
    live: parsed.is_live === true || parsed.live_status === "is_live",
    audioOnly: parsed.vcodec === "none",
  };
}

const extensionMime: Record<string, string> = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  mp4: "video/mp4",
  m4a: "audio/mp4",
  webm: "video/webm",
  opus: "audio/ogg",
  ogg: "audio/ogg",
  flac: "audio/flac",
  aac: "audio/aac",
  mpga: "audio/mpeg",
  mkv: "video/x-matroska",
};

function extraArgs(): string[] {
  return (process.env.YT_DLP_EXTRA_ARGS ?? "")
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

async function buildArgs(
  target: string,
  format: OutputFormat,
  outDir: string,
  encoder: string | null,
): Promise<string[]> {
  const args = [
    "--no-playlist",
    "--no-progress",
    "--no-warnings",
    "--no-mtime",
    "--restrict-filenames",
    "-o",
    path.join(outDir, "media.%(ext)s"),
  ];
  if (encoder) args.push("--ffmpeg-location", encoder);

  const runtime = await findJsRuntime();
  if (runtime) {
    args.push("--js-runtimes", runtime, "--remote-components", "ejs:github");
  }

  const cookies = process.env.YT_DLP_COOKIES?.trim();
  if (cookies) args.push("--cookies", cookies);
  const browser = process.env.YT_DLP_COOKIES_FROM_BROWSER?.trim();
  if (browser) args.push("--cookies-from-browser", browser);
  args.push(...extraArgs());

  if (format === "mp3") {
    args.push(
      "-f",
      "bestaudio/best",
      "-x",
      "--audio-format",
      "mp3",
      "--audio-quality",
      "0",
      "--embed-metadata",
      "--embed-thumbnail",
    );
  } else if (format === "wav") {
    args.push("-f", "bestaudio/best", "-x", "--audio-format", "wav");
  } else if (format === "mp4") {
    args.push(
      "-f",
      "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/bv*+ba/b",
      "--merge-output-format",
      "mp4",
      "--embed-metadata",
    );
  } else {
    args.push("-f", "bestaudio/best");
  }

  args.push("--", target);
  return args;
}

function cleanName(name: string, fallback: string): string {
  const clean = name
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  return clean || fallback;
}

export type PreparedFile = {
  stream: ReadableStream<Uint8Array>;
  size: number;
  filename: string;
  mime: string;
};

export async function prepareDownload(
  input: string,
  format: OutputFormat,
  requestedName: string,
): Promise<PreparedFile> {
  const match = detectPlatform(input);
  if (!match) {
    throw new Error("Use a YouTube, SoundCloud, TikTok or Spotify link.");
  }

  const binary = await findYtDlp();
  if (!binary) {
    throw new Error("yt-dlp is not installed on this machine. See the install line below.");
  }

  const encoder = format === "source" ? null : await findFfmpeg();
  if (format !== "source" && !encoder) {
    throw new Error(
      "ffmpeg is not installed, so MP3, WAV and MP4 cannot be made. Install ffmpeg or pick Source.",
    );
  }

  const resolved = await resolveTarget(match.url, match.platform);
  const outDir = await mkdtemp(path.join(os.tmpdir(), "liar-download-"));

  let result: Run;
  try {
    result = await run(binary, await buildArgs(resolved.target, format, outDir, encoder), DOWNLOAD_TIMEOUT);
  } catch (cause) {
    await rm(outDir, { recursive: true, force: true });
    throw new Error(
      cause instanceof Error && cause.message.includes("too much data")
        ? cause.message
        : "yt-dlp could not start.",
    );
  }

  if (result.code !== 0) {
    await rm(outDir, { recursive: true, force: true });
    throw new Error(errorLine(result.stderr, "The file could not be downloaded."));
  }

  const entries = await readdir(outDir);
  const produced = entries.filter((entry) => !entry.endsWith(".part") && !entry.endsWith(".ytdl"));
  if (produced.length !== 1) {
    await rm(outDir, { recursive: true, force: true });
    throw new Error("yt-dlp did not write a single file. The link may be a playlist or a live stream.");
  }

  const filePath = path.join(outDir, produced[0]);
  const details = await stat(filePath);
  if (details.size === 0) {
    await rm(outDir, { recursive: true, force: true });
    throw new Error("The downloaded file is empty.");
  }
  if (details.size > MAX_FILE) {
    await rm(outDir, { recursive: true, force: true });
    throw new Error("The file is larger than 2 GB. That is too big for this tool.");
  }

  const extension = path.extname(filePath).replace(".", "").toLowerCase() || "bin";
  const filename = `${cleanName(requestedName, "download")}.${extension}`;
  const nodeStream = createReadStream(filePath);
  const stream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;
  const dispose = () => {
    nodeStream.destroy();
    void rm(outDir, { recursive: true, force: true });
  };
  nodeStream.once("close", dispose);
  nodeStream.once("error", dispose);

  return {
    stream,
    size: details.size,
    filename,
    mime: extensionMime[extension] ?? "application/octet-stream",
  };
}
