"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Stats } from "@/components/ui";
import { canvasToBlob } from "@/lib/image/canvas";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";
import {
  VIDEO_ACCEPT,
  drawVideoFrame,
  formatClock,
  seekVideo,
} from "@/lib/video/media";
import { useVideoSource } from "@/lib/video/source";

type Thumb = { url: string; time: number };

export default function VideoAtlas() {
  const { source, meta, videoRef, load, clear: clearSource, readMeta } = useVideoSource();
  const [thumbs, setThumbs] = useState<Thumb[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const thumbUrls = useRef<string[]>([]);
  const token = useRef(0);

  useEffect(
    () => () => {
      token.current += 1;
      for (const url of thumbUrls.current) URL.revokeObjectURL(url);
    },
    [],
  );

  function clearThumbs() {
    for (const url of thumbUrls.current) URL.revokeObjectURL(url);
    thumbUrls.current = [];
    setThumbs([]);
  }

  function clear() {
    token.current += 1;
    clearSource();
    clearThumbs();
    setError("");
    setBusy(false);
  }

  function addFile(files: File[]) {
    if (!files[0]) return;
    token.current += 1;
    clearThumbs();
    load(files);
    setError("");
  }

  async function makeThumbs(video: HTMLVideoElement, duration: number) {
    const id = ++token.current;
    video.pause();
    setBusy(true);
    clearThumbs();
    const total = 6;
    const generated: string[] = [];
    try {
      for (let index = 0; index < total; index += 1) {
        const time = (duration * (index + 0.5)) / total;
        await seekVideo(video, time);
        const canvas = drawVideoFrame(video, 480);
        const blob = await canvasToBlob(canvas, "image/jpeg", 0.82);
        const url = URL.createObjectURL(blob);
        if (id !== token.current) {
          URL.revokeObjectURL(url);
          return;
        }
        generated.push(url);
        thumbUrls.current.push(url);
        setThumbs((current) => [...current, { url, time }]);
      }
    } catch {
      if (id === token.current) setError("Some key frames could not be read.");
    } finally {
      if (id === token.current) {
        setBusy(false);
        await seekVideo(video, 0).catch(() => undefined);
      } else {
        for (const url of generated) URL.revokeObjectURL(url);
      }
    }
  }

  async function saveFrame() {
    const video = videoRef.current;
    if (!video || !source) return;
    try {
      const canvas = drawVideoFrame(video, 2400);
      const blob = await canvasToBlob(canvas, "image/png");
      downloadBlob(blob, `${baseName(source.name)}-frame.png`);
    } catch {
      setError("That frame could not be saved.");
    }
  }

  const duration = meta?.duration ?? 0;

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={VIDEO_ACCEPT}
        onFiles={addFile}
        compact={Boolean(source)}
        title="Drop a video or paste here"
        hint="MP4, WebM, MOV"
      />

      {source ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{source.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                {formatBytes(source.size)}
              </p>
            </div>
            <button type="button" className="btn px-2 py-1 text-xs" onClick={clear}>
              Clear
            </button>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-line bg-black">
            <video
              ref={videoRef}
              src={source.url}
              controls
              playsInline
              aria-label="Video preview"
              className="max-h-[380px] w-full object-contain"
              onLoadedMetadata={(event) => {
                const duration = readMeta(event.currentTarget);
                void makeThumbs(event.currentTarget, duration);
              }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "length", value: meta ? formatClock(duration) : "—" },
                {
                  label: "size",
                  value: meta ? `${meta.width}×${meta.height}` : "—",
                },
                { label: "file", value: formatBytes(source.size) },
              ]}
            />
            <button
              type="button"
              className="btn"
              onClick={() => void saveFrame()}
              disabled={!meta}
            >
              Download frame
            </button>
          </div>

          <div className="mt-5">
            <span className="label">Key frames</span>
            {busy ? (
              <p className="mt-3 text-xs text-muted">Reading key frames…</p>
            ) : thumbs.length ? (
              <div className="mt-2 grid grid-cols-3 gap-2">
                {thumbs.map((thumb) => (
                  <button
                    key={thumb.url}
                    type="button"
                    className="group relative overflow-hidden rounded-lg border border-line bg-black text-left"
                    onClick={() => {
                      const video = videoRef.current;
                      if (video) video.currentTime = thumb.time;
                    }}
                    aria-label={`Jump to ${formatClock(thumb.time)}`}
                  >
                    <img
                      src={thumb.url}
                      alt={`Frame at ${formatClock(thumb.time)}`}
                      className="aspect-video w-full object-cover"
                    />
                    <span className="absolute bottom-1 left-1 rounded bg-bg/90 px-1.5 py-0.5 font-mono text-[10px] text-ink">
                      {formatClock(thumb.time)}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-muted">Key frames will appear here.</p>
            )}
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
