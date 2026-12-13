export type Platform = "youtube" | "soundcloud" | "tiktok" | "spotify";

export type OutputFormat = "mp3" | "wav" | "mp4" | "source";

export type PlatformLabel = Record<Platform, string>;

export const platformLabels: PlatformLabel = {
  youtube: "YouTube",
  soundcloud: "SoundCloud",
  tiktok: "TikTok",
  spotify: "Spotify",
};

export type FormatOption = {
  id: OutputFormat;
  label: string;
  hint: string;
  needsFfmpeg: boolean;
};

export const outputFormats: FormatOption[] = [
  {
    id: "mp3",
    label: "MP3",
    hint: "Best quality MP3. Tags written.",
    needsFfmpeg: true,
  },
  {
    id: "wav",
    label: "WAV",
    hint: "Full-size PCM WAV.",
    needsFfmpeg: true,
  },
  {
    id: "mp4",
    label: "MP4",
    hint: "Best video and audio, merged.",
    needsFfmpeg: true,
  },
  {
    id: "source",
    label: "Source",
    hint: "The original stream. No re-encode.",
    needsFfmpeg: false,
  },
];

const platformHosts: { platform: Platform; hosts: string[] }[] = [
  { platform: "youtube", hosts: ["youtube.com", "youtu.be", "music.youtube.com", "m.youtube.com"] },
  { platform: "soundcloud", hosts: ["soundcloud.com", "m.soundcloud.com", "on.soundcloud.com"] },
  { platform: "tiktok", hosts: ["tiktok.com", "m.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"] },
  { platform: "spotify", hosts: ["open.spotify.com", "spotify.link", "play.spotify.com"] },
];

function hostMatches(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

export function detectPlatform(input: string): { platform: Platform; url: URL } | null {
  const raw = input.trim();
  if (!raw) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;

  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  for (const entry of platformHosts) {
    if (entry.hosts.some((domain) => hostMatches(host, domain))) {
      return { platform: entry.platform, url };
    }
  }
  return null;
}

export function isOutputFormat(value: string): value is OutputFormat {
  return value === "mp3" || value === "wav" || value === "mp4" || value === "source";
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "—";
  const total = Math.round(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = total % 60;
  if (hours) return `${hours}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export type MediaInfo = {
  platform: Platform;
  title: string;
  uploader: string;
  duration: number;
  thumbnail: string;
  webpageUrl: string;
  live: boolean;
  audioOnly: boolean;
};

export type Capabilities = {
  ytDlp: boolean;
  ytDlpVersion: string;
  ffmpeg: boolean;
};
