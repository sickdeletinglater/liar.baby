"use client";

import { useEffect, useRef, useState } from "react";
import { Check, DropZone, Field, Note, Stats } from "@/components/ui";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";
import { VIDEO_ACCEPT, formatClock } from "@/lib/video/media";
import { recordCanvasClip } from "@/lib/video/record";
import { useVideoSource } from "@/lib/video/source";

type Turn = 0 | 90 | 180 | 270;
type Output = { url: string; blob: Blob };

export default function VideoRotator() {
  const { source, meta, videoRef, load, clear: clearSource, readMeta } = useVideoSource();
  const [turn, setTurn] = useState<Turn>(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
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
    setTurn(0);
    setFlipH(false);
    setFlipV(false);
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
    const sideways = turn === 90 || turn === 270;
    const width = sideways ? meta.height : meta.width;
    const height = sideways ? meta.width : meta.height;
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
          const sourceWidth = Math.max(1, frame.videoWidth);
          const sourceHeight = Math.max(1, frame.videoHeight);
          const scale = Math.min(
            canvasWidth / (sideways ? sourceHeight : sourceWidth),
            canvasHeight / (sideways ? sourceWidth : sourceHeight),
          );
          context.save();
          context.translate(canvasWidth / 2, canvasHeight / 2);
          context.rotate((turn * Math.PI) / 180);
          context.scale(flipH ? -1 : 1, flipV ? -1 : 1);
          context.drawImage(
            frame,
            (-sourceWidth * scale) / 2,
            (-sourceHeight * scale) / 2,
            sourceWidth * scale,
            sourceHeight * scale,
          );
          context.restore();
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

  const preview = [
    turn ? `rotate(${turn}deg)` : "",
    flipH ? "scaleX(-1)" : "",
    flipV ? "scaleY(-1)" : "",
  ]
    .filter(Boolean)
    .join(" ");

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

          <div className="mt-4 overflow-hidden rounded-xl border border-line bg-black p-2">
            <video
              ref={videoRef}
              src={source.url}
              controls
              playsInline
              aria-label="Source video"
              className="mx-auto max-h-[320px] w-full object-contain transition-transform"
              style={{ transform: preview || undefined }}
              onLoadedMetadata={(event) => readMeta(event.currentTarget)}
            />
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field label="Rotation">
              <div className="flex flex-wrap gap-1.5">
                {[0, 90, 180, 270].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={turn === value}
                    onClick={() => {
                      setTurn(value as Turn);
                      clearOutput();
                    }}
                    className={`min-h-9 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      turn === value
                        ? "border-accent bg-accent/15 text-ink"
                        : "border-line text-muted hover:text-ink"
                    }`}
                  >
                    {value}°
                  </button>
                ))}
              </div>
            </Field>
            <div className="flex flex-wrap items-end gap-4">
              <Check
                label="Flip horizontally"
                checked={flipH}
                onChange={(value) => {
                  setFlipH(value);
                  clearOutput();
                }}
              />
              <Check
                label="Flip vertically"
                checked={flipV}
                onChange={(value) => {
                  setFlipV(value);
                  clearOutput();
                }}
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "output", value: meta ? `${meta.width}×${meta.height}` : "—" },
                { label: "progress", value: busy ? formatClock(progress) : "—" },
              ]}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void exportVideo()}
              disabled={!meta || busy}
            >
              {busy ? "Recording…" : "Export video"}
            </button>
          </div>

          {output ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <video
                src={output.url}
                controls
                playsInline
                aria-label="Rotated video preview"
                className="max-h-[300px] w-full rounded-lg bg-black object-contain"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats items={[{ label: "file", value: formatBytes(output.blob.size) }]} />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => downloadBlob(output.blob, `${baseName(source.name)}-rotated.webm`)}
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
