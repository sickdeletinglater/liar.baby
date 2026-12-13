"use client";

import { useEffect, useState } from "react";
import { Field, Note, Segmented, Stats } from "@/components/ui";
import {
  detectPlatform,
  formatDuration,
  outputFormats,
  platformLabels,
  type Capabilities,
  type MediaInfo,
  type OutputFormat,
} from "@/lib/download/types";
import { downloadBlob, formatBytes } from "@/lib/utils";

const formats = outputFormats.map((format) => ({ value: format.id, label: format.label }));

export default function MediaDownloader() {
  const [url, setUrl] = useState("");
  const [format, setFormat] = useState<OutputFormat>("mp3");
  const [info, setInfo] = useState<MediaInfo | null>(null);
  const [caps, setCaps] = useState<Capabilities | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    fetch("/api/download/info")
      .then((response) => (response.ok ? (response.json() as Promise<Capabilities>) : null))
      .then((value) => {
        if (live && value) setCaps(value);
      })
      .catch(() => {
        if (live) setCaps({ ytDlp: false, ytDlpVersion: "", ffmpeg: false });
      });
    return () => {
      live = false;
    };
  }, []);

  const detected = detectPlatform(url);
  const needsFfmpeg = outputFormats.find((entry) => entry.id === format)?.needsFfmpeg ?? false;
  const ffmpegMissing = caps !== null && !caps.ffmpeg;
  const blocked = !detected || busy || (needsFfmpeg && ffmpegMissing);

  async function check() {
    if (!detected || busy) return;
    setBusy(true);
    setProgress(0);
    setError("");
    setInfo(null);
    try {
      const response = await fetch("/api/download/info", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const payload = (await response.json()) as { info?: MediaInfo; error?: string };
      if (!response.ok || !payload.info) throw new Error(payload.error ?? "The link could not be read.");
      setInfo(payload.info);
      if (payload.info.audioOnly) setFormat("mp3");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The link could not be read.");
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    if (!detected || busy) return;
    setBusy(true);
    setProgress(0);
    setError("");
    try {
      const params = new URLSearchParams({
        url,
        format,
        name: info?.title ?? "download",
      });
      const response = await fetch(`/api/download/file?${params.toString()}`);
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "The file could not be downloaded.");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("This browser cannot stream the download.");

      const total = Number(response.headers.get("content-length") ?? 0);
      const chunks: BlobPart[] = [];
      let received = 0;

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;
        chunks.push(value as BlobPart);
        received += value.length;
        if (total) setProgress(Math.min(99, Math.round((received / total) * 100)));
      }

      if (!received) throw new Error("The download came back empty.");

      const header = response.headers.get("x-filename") ?? "";
      let filename = info?.title ?? "download";
      try {
        if (header) filename = decodeURIComponent(header);
      } catch {
        filename = info?.title ?? "download";
      }

      const blob = new Blob(chunks, {
        type: response.headers.get("content-type") ?? "application/octet-stream",
      });
      downloadBlob(blob, filename);
      setProgress(100);
    } catch (cause) {
      setProgress(0);
      setError(cause instanceof Error ? cause.message : "The file could not be downloaded.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <Field label="Link" hint={detected ? platformLabels[detected.platform] : "youtube, soundcloud, tiktok, spotify"}>
        <input
          className="field font-mono text-xs"
          type="url"
          value={url}
          onChange={(event) => {
            setUrl(event.target.value);
            setInfo(null);
            setError("");
            setProgress(0);
          }}
          placeholder="https://www.youtube.com/watch?v=..."
          aria-label="Media link"
          autoComplete="off"
          spellCheck={false}
        />
      </Field>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className="btn" onClick={() => void check()} disabled={!detected || busy}>
          {busy && !progress ? "Reading…" : "Read link"}
        </button>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          {detected ? platformLabels[detected.platform] : "no link"}
        </span>
      </div>

      {info ? (
        <div className="mt-5 flex flex-wrap gap-4 rounded-xl border border-line bg-bg p-3">
          {info.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={info.thumbnail}
              alt=""
              className="h-24 w-40 rounded-lg border border-line object-cover"
              loading="lazy"
            />
          ) : null}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{info.title}</p>
            <p className="mt-0.5 truncate text-xs text-muted">{info.uploader || platformLabels[info.platform]}</p>
            <div className="mt-2">
              <Stats
                items={[
                  { label: "length", value: info.live ? "live" : formatDuration(info.duration) },
                  { label: "from", value: platformLabels[info.platform] },
                  { label: "audio only", value: info.audioOnly ? "yes" : "no" },
                ]}
              />
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-5 space-y-2">
        <span className="label">Format</span>
        <Segmented
          label="Output format"
          value={format}
          onChange={setFormat}
          options={formats}
        />
        <p className="text-[11px] leading-relaxed text-muted">
          {outputFormats.find((entry) => entry.id === format)?.hint}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary" onClick={() => void download()} disabled={blocked}>
          {busy && progress ? `Downloading… ${progress}%` : "Download"}
        </button>
        {progress > 0 && progress < 100 ? (
          <div className="h-1 min-w-48 flex-1 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${progress}%` }} />
          </div>
        ) : null}
        {info ? (
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {format}
          </span>
        ) : null}
      </div>

      {progress === 100 ? (
        <p className="mt-3 text-[11px] text-emerald-300">Saved to your downloads folder.</p>
      ) : null}

      {ffmpegMissing ? (
        <div className="mt-4 space-y-2 rounded-xl border border-line bg-bg px-3 py-2">
          <p className="text-[11px] leading-relaxed text-muted">
            ffmpeg is not found on the machine that runs this app. MP3, WAV and MP4 need it. The Source
            format still works.
          </p>
          <code className="block break-all font-mono text-[10px] leading-relaxed text-ink/80">
            winget install Gyan.FFmpeg
          </code>
        </div>
      ) : null}

      {caps && !caps.ytDlp ? (
        <div className="mt-4 space-y-2 rounded-xl border border-line bg-bg px-3 py-2">
          <p className="text-[11px] leading-relaxed text-muted">
            yt-dlp is not found on the machine that runs this app. It does the actual fetching.
          </p>
          <code className="block break-all font-mono text-[10px] leading-relaxed text-ink/80">
            winget install yt-dlp.yt-dlp
          </code>
        </div>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
