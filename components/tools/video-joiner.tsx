"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Stats } from "@/components/ui";
import { baseName, cn, downloadBlob, formatBytes } from "@/lib/utils";
import { VIDEO_ACCEPT, formatClock } from "@/lib/video/media";
import { readClipInfo, recordJoin, evenSize } from "@/lib/video/join";

type Clip = {
  id: string;
  name: string;
  size: number;
  url: string;
  duration: number;
  width: number;
  height: number;
};

type Output = { url: string; blob: Blob };

const MAX_EDGE = 1920;

export default function VideoJoiner() {
  const [clips, setClips] = useState<Clip[]>([]);
  const [output, setOutput] = useState<Output | null>(null);
  const [busy, setBusy] = useState(false);
  const [clipIndex, setClipIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");
  const outputUrl = useRef("");
  const urls = useRef<string[]>([]);

  useEffect(
    () => () => {
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
      for (const url of urls.current) URL.revokeObjectURL(url);
    },
    [],
  );

  function clearOutput() {
    if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    outputUrl.current = "";
    setOutput(null);
    setProgress(0);
    setElapsed(0);
    setClipIndex(0);
  }

  async function addFiles(files: File[]) {
    if (!files.length) return;
    clearOutput();
    setError("");
    const added: Clip[] = [];
    const failed: string[] = [];

    for (const file of files) {
      const url = URL.createObjectURL(file);
      try {
        const info = await readClipInfo(url);
        if (!info.width || !info.height) throw new Error("no picture");
        urls.current.push(url);
        added.push({
          id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          size: file.size,
          url,
          duration: info.duration,
          width: info.width,
          height: info.height,
        });
      } catch {
        URL.revokeObjectURL(url);
        failed.push(file.name);
      }
    }

    setClips((current) => [...current, ...added]);
    if (failed.length) {
      setError(
        `${failed.join(", ")} could not be read. The browser may not support the codec. Try MP4 with H.264 or WebM.`,
      );
    }
  }

  function move(index: number, direction: -1 | 1) {
    const next = index + direction;
    if (next < 0 || next >= clips.length) return;
    const list = [...clips];
    const [item] = list.splice(index, 1);
    list.splice(next, 0, item);
    setClips(list);
    clearOutput();
  }

  function remove(id: string) {
    const item = clips.find((clip) => clip.id === id);
    if (item) {
      URL.revokeObjectURL(item.url);
      urls.current = urls.current.filter((url) => url !== item.url);
    }
    setClips((current) => current.filter((clip) => clip.id !== id));
    clearOutput();
  }

  function clear() {
    for (const clip of clips) URL.revokeObjectURL(clip.url);
    urls.current = [];
    setClips([]);
    clearOutput();
    setError("");
    setBusy(false);
  }

  const total = clips.reduce((sum, clip) => sum + (clip.duration || 0), 0);
  const first = clips[0];

  async function join() {
    if (clips.length < 2 || busy || !first) return;
    const widest = clips.reduce((best, clip) => Math.max(best, clip.width), 0);
    const scale = Math.min(1, MAX_EDGE / Math.max(1, widest));
    const width = evenSize(
      clips.reduce((best, clip) => Math.max(best, clip.width * scale), 0),
    );
    const height = evenSize(width / Math.max(0.0001, first.width / first.height));

    setBusy(true);
    setError("");
    clearOutput();
    try {
      const blob = await recordJoin({
        urls: clips.map((clip) => clip.url),
        width,
        height,
        onClip: (index) => setClipIndex(index),
        onProgress: (seconds, length) => {
          setProgress(seconds);
          setElapsed(length);
        },
      });
      const url = URL.createObjectURL(blob);
      outputUrl.current = url;
      setOutput({ url, blob });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The clips could not be joined.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={VIDEO_ACCEPT}
        multiple
        onFiles={(files) => void addFiles(files)}
        compact={clips.length > 0}
        title="Drop two or more clips, or paste here"
        hint="MP4, WebM, MOV. Add more at any time."
      />

      {clips.length ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "clips", value: String(clips.length) },
                { label: "length", value: formatClock(total) },
              ]}
            />
            <button type="button" className="btn px-2 py-1 text-xs" onClick={clear}>
              Clear all
            </button>
          </div>

          <ol className="mt-3 space-y-2">
            {clips.map((clip, index) => (
              <li
                key={clip.id}
                className="flex items-center gap-3 rounded-xl border border-line bg-bg px-3 py-2.5"
              >
                <span className="w-5 shrink-0 font-mono text-[11px] text-muted">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ink">{clip.name}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted">
                    {formatClock(clip.duration)} · {clip.width}×{clip.height} ·{" "}
                    {formatBytes(clip.size)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    className="btn px-2 py-1 text-[11px]"
                    aria-label={`Move ${clip.name} up`}
                    disabled={index === 0 || busy}
                    onClick={() => move(index, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn px-2 py-1 text-[11px]"
                    aria-label={`Move ${clip.name} down`}
                    disabled={index === clips.length - 1 || busy}
                    onClick={() => move(index, 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="btn px-2 py-1 text-[11px]"
                    aria-label={`Remove ${clip.name}`}
                    disabled={busy}
                    onClick={() => remove(clip.id)}
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                {
                  label: "now",
                  value: busy ? `clip ${Math.min(clipIndex + 1, clips.length)} of ${clips.length}` : "—",
                },
                {
                  label: "progress",
                  value: busy ? `${formatClock(progress)} / ${formatClock(elapsed)}` : "—",
                },
              ]}
            />
            <button
              type="button"
              className={cn("btn btn-primary", busy && "opacity-70")}
              onClick={() => void join()}
              disabled={clips.length < 2 || busy}
            >
              {busy ? "Recording…" : "Join clips"}
            </button>
          </div>

          {busy ? (
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-bg">
              <div
                className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-300"
                style={{
                  width: `${Math.min(100, elapsed > 0 ? (progress / elapsed) * 100 : 0)}%`,
                }}
              />
            </div>
          ) : null}

          {output ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <video
                src={output.url}
                controls
                playsInline
                aria-label="Joined video preview"
                className="max-h-[320px] w-full rounded-lg bg-black object-contain"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats
                  items={[
                    { label: "file", value: formatBytes(output.blob.size) },
                    { label: "length", value: formatClock(total) },
                  ]}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => downloadBlob(output.blob, `${baseName(first.name)}-joined.webm`)}
                >
                  Download
                </button>
              </div>
            </div>
          ) : null}

          <div className="mt-4 space-y-1.5 text-xs leading-relaxed text-muted">
            <p>
              Join runs in real time: one minute of video takes about one minute to record. Leave the
              tab open until it finishes.
            </p>
            <p>
              The file downloads as WebM in most browsers. Clips must be readable by the browser;
              MP4 with H.264 usually works, while some codecs do not.
            </p>
            <p>Nothing is uploaded. Every clip is played and recorded in this page.</p>
          </div>
        </>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
