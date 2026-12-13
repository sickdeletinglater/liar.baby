"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Slider, Stats } from "@/components/ui";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";
import { VIDEO_ACCEPT, formatClock } from "@/lib/video/media";
import { recordCanvasClip } from "@/lib/video/record";
import { useVideoSource } from "@/lib/video/source";

const PRESETS = [0.5, 1, 1.5, 2, 4];

type Output = { url: string; blob: Blob; seconds: number };

export default function VideoSpeed() {
  const { source, meta, videoRef, load, clear: clearSource, readMeta } = useVideoSource();
  const [speed, setSpeed] = useState(1);
  const [output, setOutput] = useState<Output | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const outputUrl = useRef("");

  useEffect(
    () => () => {
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    },
    [],
  );

  function clearOutput() {
    if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    outputUrl.current = "";
    setOutput(null);
    setProgress(0);
  }

  function clear() {
    clearOutput();
    clearSource();
    setSpeed(1);
    setError("");
  }

  function addFile(files: File[]) {
    if (!files[0]) return;
    clearOutput();
    load(files);
    setError("");
  }

  async function exportVideo() {
    const video = videoRef.current;
    if (!video || !meta || !source || busy) return;
    const scale = Math.min(1, 1920 / Math.max(1, meta.width));
    const width = Math.max(2, Math.round(meta.width * scale));
    const height = Math.max(2, Math.round(meta.height * scale));
    setBusy(true);
    setError("");
    setProgress(0);
    clearOutput();
    try {
      const blob = await recordCanvasClip({
        video,
        start: 0,
        end: meta.duration,
        audio: true,
        width,
        height,
        speed,
        onProgress: setProgress,
        draw: (context, frame, canvasWidth, canvasHeight) => {
          context.drawImage(frame, 0, 0, canvasWidth, canvasHeight);
        },
      });
      const url = URL.createObjectURL(blob);
      outputUrl.current = url;
      setOutput({ url, blob, seconds: meta.duration / speed });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The video could not be exported.");
    } finally {
      setBusy(false);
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
              className="max-h-[320px] w-full object-contain"
              onLoadedMetadata={(event) => {
                readMeta(event.currentTarget);
                event.currentTarget.playbackRate = speed;
              }}
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {PRESETS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={speed === value}
                onClick={() => {
                  setSpeed(value);
                  clearOutput();
                  if (videoRef.current) videoRef.current.playbackRate = value;
                }}
                className={`min-h-9 rounded-lg border px-3 text-xs font-medium transition-colors ${
                  speed === value
                    ? "border-accent bg-accent/15 text-ink"
                    : "border-line text-muted hover:text-ink"
                }`}
              >
                {value}×
              </button>
            ))}
          </div>

          <div className="mt-4">
            <Slider
              label="Speed"
              value={speed}
              min={0.25}
              max={4}
              step={0.05}
              onChange={(value) => {
                setSpeed(value);
                clearOutput();
                if (videoRef.current) videoRef.current.playbackRate = value;
              }}
              display={`${speed.toFixed(2)}×`}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "source", value: meta ? formatClock(meta.duration) : "—" },
                { label: "result", value: meta ? formatClock(meta.duration / speed) : "—" },
                { label: "progress", value: busy && meta ? `${Math.round((progress / meta.duration) * 100)}%` : "—" },
              ]}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void exportVideo()}
              disabled={!meta || busy}
            >
              {busy ? "Recording…" : `Export at ${speed.toFixed(2)}×`}
            </button>
          </div>

          {output ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <video
                src={output.url}
                controls
                playsInline
                aria-label="Speed changed video preview"
                className="max-h-[300px] w-full rounded-lg bg-black object-contain"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats
                  items={[
                    { label: "length", value: formatClock(output.seconds) },
                    { label: "file", value: formatBytes(output.blob.size) },
                  ]}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    downloadBlob(output.blob, `${baseName(source.name)}-${speed.toFixed(2)}x.webm`)
                  }
                >
                  Download
                </button>
              </div>
            </div>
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
