"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Slider, Stats } from "@/components/ui";
import { canvasToBlob } from "@/lib/image/canvas";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";
import {
  VIDEO_ACCEPT,
  drawVideoFrame,
  formatClock,
  seekVideo,
} from "@/lib/video/media";
import { useVideoSource } from "@/lib/video/source";

type Frame = { url: string; time: number; blob: Blob };

export default function FrameExtractor() {
  const { source, meta, videoRef, load, clear: clearSource, readMeta } = useVideoSource();
  const [count, setCount] = useState(6);
  const [frames, setFrames] = useState<Frame[]>([]);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [error, setError] = useState("");
  const frameUrls = useRef<string[]>([]);
  const token = useRef(0);

  useEffect(
    () => () => {
      token.current += 1;
      for (const url of frameUrls.current) URL.revokeObjectURL(url);
    },
    [],
  );

  function clearFrames() {
    for (const url of frameUrls.current) URL.revokeObjectURL(url);
    frameUrls.current = [];
    setFrames([]);
    setProgress(0);
  }

  function clear() {
    token.current += 1;
    clearSource();
    clearFrames();
    setError("");
    setBusy(false);
  }

  function addFile(files: File[]) {
    if (!files[0]) return;
    token.current += 1;
    clearFrames();
    load(files);
    setError("");
  }

  async function extract() {
    const video = videoRef.current;
    if (!video || !meta || busy) return;
    const id = ++token.current;
    const total = Math.max(1, Math.min(12, Math.round(count)));
    clearFrames();
    setBusy(true);
    setError("");
    try {
      video.pause();
      for (let index = 0; index < total; index += 1) {
        const time = (meta.duration * (index + 0.5)) / total;
        await seekVideo(video, time);
        const canvas = drawVideoFrame(video, 1800);
        const blob = await canvasToBlob(canvas, "image/png");
        if (id !== token.current) return;
        const url = URL.createObjectURL(blob);
        frameUrls.current.push(url);
        setFrames((current) => [...current, { url, time, blob }]);
        setProgress((index + 1) / total);
      }
    } catch {
      if (id === token.current) setError("The frames could not be read from this video.");
    } finally {
      if (id === token.current) {
        setBusy(false);
        await seekVideo(video, 0).catch(() => undefined);
      }
    }
  }

  async function downloadAll() {
    if (!source || !frames.length || zipping) return;
    setZipping(true);
    setError("");
    try {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      const stem = baseName(source.name);
      frames.forEach((frame, index) => {
        zip.file(`${stem}-frame-${String(index + 1).padStart(2, "0")}.png`, frame.blob);
      });
      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(blob, `${stem}-frames.zip`);
    } catch {
      setError("The ZIP file could not be built.");
    } finally {
      setZipping(false);
    }
  }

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
                {meta ? ` · ${formatClock(meta.duration)} · ${meta.width}×${meta.height}` : ""}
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
              aria-label="Source video"
              className="max-h-[340px] w-full object-contain"
              onLoadedMetadata={(event) => {
                readMeta(event.currentTarget);
              }}
            />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <Slider
              label="Frames"
              value={count}
              min={1}
              max={12}
              onChange={setCount}
              display={`${count}`}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void extract()}
              disabled={!meta || busy}
            >
              {busy ? `Extracting… ${Math.round(progress * 100)}%` : "Extract frames"}
            </button>
          </div>

          {frames.length ? (
            <>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <span className="label">{frames.length} frames</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => void downloadAll()}
                    disabled={zipping || busy}
                  >
                    {zipping ? "Working…" : "Download ZIP"}
                  </button>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {frames.map((frame, index) => (
                  <div
                    key={frame.url}
                    className="overflow-hidden rounded-lg border border-line bg-black"
                  >
                    <img
                      src={frame.url}
                      alt={`Frame ${index + 1} at ${formatClock(frame.time)}`}
                      className="aspect-video w-full object-cover"
                    />
                    <div className="flex items-center justify-between gap-2 px-2 py-1.5">
                      <span className="font-mono text-[10px] text-muted">
                        {formatClock(frame.time)}
                      </span>
                      <button
                        type="button"
                        className="text-[11px] text-accent hover:text-ink"
                        onClick={() =>
                          downloadBlob(
                            frame.blob,
                            `${baseName(source.name)}-frame-${String(index + 1).padStart(2, "0")}.png`,
                          )
                        }
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : null}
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
