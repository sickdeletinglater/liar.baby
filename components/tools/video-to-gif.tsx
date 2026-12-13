"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Slider, Stats } from "@/components/ui";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";
import { VIDEO_ACCEPT, formatClock, seekVideo } from "@/lib/video/media";
import { createGif } from "@/lib/video/gif";
import { useVideoSource } from "@/lib/video/source";

type Output = {
  url: string;
  blob: Blob;
  size: number;
  width: number;
  height: number;
  frames: number;
};

export default function VideoToGif() {
  const { source, meta, videoRef, load, clear: clearSource, readMeta } = useVideoSource();
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [fps, setFps] = useState(10);
  const [width, setWidth] = useState(480);
  const [output, setOutput] = useState<Output | null>(null);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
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
    setStart(0);
    setEnd(0);
    setError("");
    setBusy(false);
  }

  function addFile(files: File[]) {
    if (!files[0]) return;
    clearOutput();
    load(files);
    setStart(0);
    setEnd(0);
    setError("");
  }

  function setStartPoint(value: number) {
    const maximum = meta ? Math.max(0, meta.duration - 0.1) : 0;
    setStart(Math.max(0, Math.min(value, maximum, end - 0.1)));
  }

  function setEndPoint(value: number) {
    const maximum = meta?.duration ?? 0;
    setEnd(Math.min(maximum, Math.max(value, start + 0.1)));
  }

  async function make() {
    const video = videoRef.current;
    if (!video || !meta || !source || busy) return;
    if (end - start < 0.1) {
      setError("Choose a range of at least 0.1 seconds.");
      return;
    }
    setBusy(true);
    setError("");
    setProgress(0);
    clearOutput();
    try {
      const result = await createGif(video, start, end, fps, width, setProgress);
      const url = URL.createObjectURL(result.blob);
      outputUrl.current = url;
      setOutput({ ...result, url, size: result.blob.size });
      setProgress(1);
      await seekVideo(video, start).catch(() => undefined);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The GIF could not be built.");
    } finally {
      setBusy(false);
    }
  }

  const duration = meta?.duration ?? 0;
  const endMax = Math.max(0.1, duration);
  const startMax = Math.max(0, duration - 0.1);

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
                const nextDuration = readMeta(event.currentTarget);
                setStart(0);
                setEnd(nextDuration);
              }}
            />
          </div>

          {meta ? (
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Slider
                label="Start"
                value={start}
                min={0}
                max={startMax}
                step={0.1}
                onChange={setStartPoint}
                display={formatClock(start)}
              />
              <Slider
                label="End"
                value={end}
                min={Math.min(endMax, start + 0.1)}
                max={endMax}
                step={0.1}
                onChange={setEndPoint}
                display={formatClock(end)}
              />
              <Slider
                label="Frame rate"
                value={fps}
                min={5}
                max={20}
                onChange={setFps}
                display={`${fps} fps`}
              />
              <Slider
                label="Width"
                value={width}
                min={160}
                max={640}
                step={20}
                onChange={setWidth}
                display={`${width} px`}
              />
            </div>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "range", value: formatClock(Math.max(0, end - start)) },
                { label: "progress", value: busy ? `${Math.round(progress * 100)}%` : "—" },
              ]}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void make()}
              disabled={!meta || busy || end - start < 0.1}
            >
              {busy ? "Working…" : "Make GIF"}
            </button>
          </div>

          {output ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <img
                src={output.url}
                alt="GIF made from the video"
                className="mx-auto max-h-[360px] max-w-full rounded-lg"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats
                  items={[
                    { label: "size", value: `${output.width}×${output.height}` },
                    { label: "frames", value: `${output.frames}` },
                    { label: "file", value: formatBytes(output.size) },
                  ]}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => downloadBlob(output.blob, `${baseName(source.name)}.gif`)}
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
