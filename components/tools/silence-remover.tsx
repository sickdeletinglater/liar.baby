"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DropZone, Field, Note, Segmented, Slider, Stats } from "@/components/ui";
import {
  AUDIO_ACCEPT,
  channelsOf,
  decodeAudioFile,
  drawWaveform,
  extractPeaks,
  formatTime,
  wavBlob,
} from "@/lib/audio/tools";
import { loudSegments, renderSegments } from "@/lib/audio/edit";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; duration: number };
type Mode = "cut" | "shorten";

export default function SilenceRemover() {
  const [source, setSource] = useState<Source | null>(null);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [threshold, setThreshold] = useState(-45);
  const [minSilence, setMinSilence] = useState(0.5);
  const [mode, setMode] = useState<Mode>("cut");
  const [gap, setGap] = useState(0.25);
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const wave = useRef<HTMLCanvasElement>(null);
  const resultUrl = useRef("");

  const segments = useMemo(
    () => (buffer ? loudSegments(buffer, threshold, minSilence) : []),
    [buffer, threshold, minSilence],
  );

  const keptSeconds = segments.reduce(
    (total, segment) => total + (segment.end - segment.start) / (buffer?.sampleRate ?? 1),
    0,
  );
  const removedSeconds = Math.max(0, (buffer?.duration ?? 0) - keptSeconds);

  useEffect(
    () => () => {
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    },
    [],
  );

  useEffect(() => {
    const canvas = wave.current;
    if (!buffer || !canvas) return;
    drawWaveform(canvas, extractPeaks(channelsOf(buffer), 720), {
      width: 960,
      height: 144,
      color: "#a855f7",
    });
    const context = canvas.getContext("2d");
    if (!context) return;
    context.fillStyle = "rgba(248, 113, 113, 0.22)";
    let cursor = 0;
    for (const segment of segments) {
      if (segment.start > cursor) {
        context.fillRect(
          (cursor / buffer.length) * canvas.width,
          0,
          ((segment.start - cursor) / buffer.length) * canvas.width,
          canvas.height,
        );
      }
      cursor = Math.max(cursor, segment.end);
    }
    if (cursor < buffer.length) {
      context.fillRect(
        (cursor / buffer.length) * canvas.width,
        0,
        ((buffer.length - cursor) / buffer.length) * canvas.width,
        canvas.height,
      );
    }
  }, [buffer, segments]);

  function clearResult() {
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    resultUrl.current = "";
    setResult(null);
  }

  async function load(files: File[]) {
    const file = files[0];
    if (!file) return;
    setBusy(true);
    setError("");
    clearResult();
    try {
      const decoded = await decodeAudioFile(file);
      setBuffer(decoded);
      setSource({ name: file.name, size: file.size, duration: decoded.duration });
    } catch {
      setError("This file could not be decoded as audio. Try MP3, WAV, M4A, AAC or OGG.");
      setBuffer(null);
      setSource(null);
    } finally {
      setBusy(false);
    }
  }

  async function run() {
    if (!buffer || !segments.length) return;
    setBusy(true);
    setError("");
    clearResult();
    try {
      const rendered = renderSegments(buffer, segments, mode === "shorten" ? gap : 0);
      const blob = wavBlob(rendered);
      const url = URL.createObjectURL(blob);
      resultUrl.current = url;
      setResult({ blob, url });
    } catch {
      setError("The silence could not be removed. Try a higher threshold or a shorter minimum.");
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    clearResult();
    setBuffer(null);
    setSource(null);
    setError("");
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={AUDIO_ACCEPT}
        onFiles={load}
        compact={Boolean(source)}
        title="Drop an audio file or paste here"
        hint="MP3, WAV, M4A, AAC, OGG, FLAC"
      />

      {source ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{source.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                {formatBytes(source.size)} · {formatTime(source.duration)}
              </p>
            </div>
            <button type="button" className="btn px-2 py-1 text-xs" onClick={clear}>
              Clear
            </button>
          </div>

          <div className="mt-4 overflow-hidden rounded-lg border border-line bg-bg">
            <canvas ref={wave} aria-label="Waveform with silent parts marked" className="h-36 w-full" />
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Slider
              label="Silence threshold"
              value={threshold}
              min={-70}
              max={-20}
              step={1}
              onChange={setThreshold}
              display={`${threshold} dBFS`}
            />
            <Slider
              label="Minimum silence"
              value={minSilence}
              min={0.1}
              max={3}
              step={0.1}
              onChange={setMinSilence}
              display={`${minSilence.toFixed(1)} s`}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-end gap-4">
            <Field label="Mode">
              <Segmented
                label="Mode"
                value={mode}
                onChange={setMode}
                options={[
                  { value: "cut", label: "Cut out" },
                  { value: "shorten", label: "Shorten" },
                ]}
              />
            </Field>
            {mode === "shorten" ? (
              <div className="w-52">
                <Slider
                  label="Keep gap"
                  value={gap}
                  min={0}
                  max={1}
                  step={0.05}
                  onChange={setGap}
                  display={`${gap.toFixed(2)} s`}
                />
              </div>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "loud parts", value: String(segments.length) },
                { label: "removed", value: formatTime(removedSeconds) },
                { label: "kept", value: formatTime(keptSeconds) },
              ]}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void run()}
              disabled={busy || !segments.length}
            >
              {busy ? "Working…" : "Remove silence"}
            </button>
          </div>

          {result ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <audio controls src={result.url} className="w-full" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats items={[{ label: "file", value: formatBytes(result.blob.size) }]} />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => downloadBlob(result.blob, `${baseName(source.name)}-silence-cut.wav`)}
                >
                  Download WAV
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
