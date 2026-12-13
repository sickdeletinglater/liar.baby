"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DropZone, Field, Note, Slider, Stats } from "@/components/ui";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";
import { VIDEO_ACCEPT, formatClock } from "@/lib/video/media";
import { recordCanvasClip } from "@/lib/video/record";
import { useVideoSource } from "@/lib/video/source";

type Ratio = { id: string; label: string; value: number | null };

const RATIOS: Ratio[] = [
  { id: "free", label: "Source", value: null },
  { id: "square", label: "1:1", value: 1 },
  { id: "portrait", label: "4:5", value: 4 / 5 },
  { id: "vertical", label: "9:16", value: 9 / 16 },
  { id: "wide", label: "16:9", value: 16 / 9 },
];

type Output = { url: string; blob: Blob };

export default function VideoCrop() {
  const { source, meta, videoRef, load, clear: clearSource, readMeta } = useVideoSource();
  const [ratio, setRatio] = useState("source");
  const [zoom, setZoom] = useState(100);
  const [offsetX, setOffsetX] = useState(50);
  const [offsetY, setOffsetY] = useState(50);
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

  const crop = useMemo(() => {
    if (!meta) return null;
    const chosen = RATIOS.find((entry) => entry.id === ratio)?.value ?? null;
    const aspect = chosen ?? meta.width / Math.max(1, meta.height);
    let width = meta.width;
    let height = width / aspect;
    if (height > meta.height) {
      height = meta.height;
      width = height * aspect;
    }
    width *= zoom / 100;
    height *= zoom / 100;
    return {
      x: Math.max(0, (meta.width - width) * (offsetX / 100)),
      y: Math.max(0, (meta.height - height) * (offsetY / 100)),
      width,
      height,
    };
  }, [meta, ratio, zoom, offsetX, offsetY]);

  function clearOutput() {
    if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    outputUrl.current = "";
    setOutput(null);
    setProgress(0);
  }

  function clear() {
    clearOutput();
    clearSource();
    setRatio("source");
    setZoom(100);
    setOffsetX(50);
    setOffsetY(50);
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
    if (!video || !meta || !crop || !source || busy) return;
    const width = Math.max(2, Math.round(crop.width / 2) * 2);
    const height = Math.max(2, Math.round(crop.height / 2) * 2);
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
        onProgress: setProgress,
        draw: (context, frame, canvasWidth, canvasHeight) => {
          context.drawImage(
            frame,
            crop.x,
            crop.y,
            crop.width,
            crop.height,
            0,
            0,
            canvasWidth,
            canvasHeight,
          );
        },
      });
      const url = URL.createObjectURL(blob);
      outputUrl.current = url;
      setOutput({ url, blob });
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

          <div
            className="relative mt-4 overflow-hidden rounded-xl border border-line bg-black"
            style={meta ? { aspectRatio: `${meta.width} / ${meta.height}` } : undefined}
          >
            <video
              ref={videoRef}
              src={source.url}
              controls
              playsInline
              aria-label="Source video"
              className="h-full w-full object-contain"
              onLoadedMetadata={(event) => readMeta(event.currentTarget)}
            />
            {crop && meta ? (
              <div
                aria-hidden
                className="pointer-events-none absolute border-2 border-[var(--color-accent)] shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
                style={{
                  left: `${(crop.x / meta.width) * 100}%`,
                  top: `${(crop.y / meta.height) * 100}%`,
                  width: `${(crop.width / meta.width) * 100}%`,
                  height: `${(crop.height / meta.height) * 100}%`,
                }}
              />
            ) : null}
          </div>

          <div className="mt-5">
            <Field label="Aspect ratio">
              <div className="flex flex-wrap gap-1.5">
                {RATIOS.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    aria-pressed={ratio === entry.id}
                    onClick={() => {
                      setRatio(entry.id);
                      clearOutput();
                    }}
                    className={`min-h-9 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      ratio === entry.id
                        ? "border-accent bg-accent/15 text-ink"
                        : "border-line text-muted hover:text-ink"
                    }`}
                  >
                    {entry.label}
                  </button>
                ))}
              </div>
            </Field>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Slider
              label="Size"
              value={zoom}
              min={20}
              max={100}
              step={1}
              onChange={(value) => {
                setZoom(value);
                clearOutput();
              }}
              display={`${zoom}%`}
            />
            <Slider
              label="Across"
              value={offsetX}
              min={0}
              max={100}
              step={1}
              onChange={(value) => {
                setOffsetX(value);
                clearOutput();
              }}
              display={`${offsetX}%`}
            />
            <Slider
              label="Down"
              value={offsetY}
              min={0}
              max={100}
              step={1}
              onChange={(value) => {
                setOffsetY(value);
                clearOutput();
              }}
              display={`${offsetY}%`}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "crop", value: crop ? `${Math.round(crop.width)}×${Math.round(crop.height)}` : "—" },
                { label: "progress", value: busy ? formatClock(progress) : "—" },
              ]}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void exportVideo()}
              disabled={!meta || busy}
            >
              {busy ? "Recording…" : "Export crop"}
            </button>
          </div>

          {output ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <video
                src={output.url}
                controls
                playsInline
                aria-label="Cropped video preview"
                className="max-h-[300px] w-full rounded-lg bg-black object-contain"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats items={[{ label: "file", value: formatBytes(output.blob.size) }]} />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => downloadBlob(output.blob, `${baseName(source.name)}-cropped.webm`)}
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
