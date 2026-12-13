"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Stats } from "@/components/ui";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";
import { VIDEO_ACCEPT, formatClock } from "@/lib/video/media";
import { recordClip } from "@/lib/video/record";
import { useVideoSource } from "@/lib/video/source";

type Output = { url: string; blob: Blob; size: number };

export default function VideoMuter() {
  const { source, meta, videoRef, load, clear: clearSource, readMeta } = useVideoSource();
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
    setError("");
    setBusy(false);
  }

  function addFile(files: File[]) {
    if (!files[0]) return;
    clearOutput();
    load(files);
    setError("");
  }

  async function mute() {
    const video = videoRef.current;
    if (!video || !meta || !source || busy) return;
    setBusy(true);
    setError("");
    setProgress(0);
    clearOutput();
    try {
      const blob = await recordClip({
        video,
        start: 0,
        end: meta.duration,
        audio: false,
        onProgress: setProgress,
      });
      const url = URL.createObjectURL(blob);
      outputUrl.current = url;
      setOutput({ url, blob, size: blob.size });
      video.pause();
      video.currentTime = 0;
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "The sound could not be removed.",
      );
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
              className="max-h-[340px] w-full object-contain"
              onLoadedMetadata={(event) => {
                readMeta(event.currentTarget);
              }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "length", value: meta ? formatClock(meta.duration) : "—" },
                { label: "progress", value: busy ? formatClock(progress) : "—" },
              ]}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void mute()}
              disabled={!meta || busy}
            >
              {busy ? "Working…" : "Remove audio"}
            </button>
          </div>

          {output ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <video
                src={output.url}
                controls
                playsInline
                aria-label="Muted video preview"
                className="max-h-[300px] w-full rounded-lg bg-black object-contain"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats items={[{ label: "file", value: formatBytes(output.size) }]} />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => downloadBlob(output.blob, `${baseName(source.name)}-muted.webm`)}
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
