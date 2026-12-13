"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Segmented, Stats } from "@/components/ui";
import {
  AUDIO_ACCEPT,
  channelsOf,
  dbToGain,
  decodeAudioFile,
  formatDb,
  formatTime,
  integratedLufs,
  peakDb,
  planGain,
  renderAudio,
  wavBlob,
} from "@/lib/audio/tools";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

const TARGETS = [
  { value: "-14", label: "-14", hint: "Streaming" },
  { value: "-16", label: "-16", hint: "Podcast" },
  { value: "-23", label: "-23", hint: "Broadcast" },
] as const;

type Source = {
  name: string;
  size: number;
  duration: number;
  sampleRate: number;
  channels: number;
};

type Measurement = { lufs: number; peak: number };
type Result = { blob: Blob; url: string; duration: number };

export default function AudioNormaliser() {
  const [source, setSource] = useState<Source | null>(null);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [measurement, setMeasurement] = useState<Measurement | null>(null);
  const [target, setTarget] = useState("-14");
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [measuring, setMeasuring] = useState(false);
  const [error, setError] = useState("");
  const resultUrl = useRef("");

  useEffect(
    () => () => {
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    },
    [],
  );

  const plan =
    measurement && Number.isFinite(measurement.lufs)
      ? planGain(measurement.lufs, measurement.peak, Number(target))
      : null;

  function releaseResult() {
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    resultUrl.current = "";
    setResult(null);
  }

  async function load(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    releaseResult();
    setMeasurement(null);
    setBusy(true);
    try {
      const decoded = await decodeAudioFile(file);
      setBuffer(decoded);
      setSource({
        name: file.name,
        size: file.size,
        duration: decoded.duration,
        sampleRate: decoded.sampleRate,
        channels: decoded.numberOfChannels,
      });
      setMeasuring(true);
      await new Promise((resolve) => setTimeout(resolve, 0));
      const channels = channelsOf(decoded);
      setMeasurement({
        lufs: integratedLufs(channels, decoded.sampleRate),
        peak: peakDb(channels),
      });
    } catch {
      setError("This file could not be decoded as audio. Try MP3, WAV, M4A, AAC or OGG.");
      setBuffer(null);
      setSource(null);
    } finally {
      setMeasuring(false);
      setBusy(false);
    }
  }

  async function normalise() {
    if (!buffer || !source || !plan) return;
    setBusy(true);
    setError("");
    try {
      const rendered = await renderAudio(buffer, { gain: dbToGain(plan.gainDb) });
      const blob = wavBlob(rendered);
      releaseResult();
      const url = URL.createObjectURL(blob);
      resultUrl.current = url;
      setResult({ blob, url, duration: rendered.duration });
    } catch {
      setError("The normalised file could not be written. Try a shorter audio file.");
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    releaseResult();
    setBuffer(null);
    setSource(null);
    setMeasurement(null);
    setError("");
  }

  const targetInfo = TARGETS.find((item) => item.value === target);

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
                {formatBytes(source.size)} · {formatTime(source.duration)} · {source.channels} ch ·{" "}
                {source.sampleRate} Hz
              </p>
            </div>
            <button type="button" className="btn px-2 py-1 text-xs" onClick={clear}>
              Clear
            </button>
          </div>

          <div className="mt-5 space-y-2">
            <span className="label">Target loudness</span>
            <Segmented
              label="Target loudness"
              value={target}
              onChange={setTarget}
              options={TARGETS.map((item) => ({ value: item.value, label: item.label }))}
            />
            <p className="text-[11px] text-muted">{targetInfo?.hint}</p>
          </div>

          <div className="mt-5">
            {measuring ? (
              <p className="font-mono text-[10px] uppercase tracking-widest text-accent">
                Measuring loudness…
              </p>
            ) : measurement && plan ? (
              <Stats
                items={[
                  { label: "loudness", value: formatDb(measurement.lufs, "LUFS") },
                  { label: "peak", value: formatDb(measurement.peak, "dBFS") },
                  { label: "gain", value: `${plan.gainDb >= 0 ? "+" : ""}${plan.gainDb.toFixed(1)} dB` },
                  { label: "output peak", value: formatDb(plan.outPeakDb, "dBFS") },
                ]}
              />
            ) : (
              <p className="text-xs text-muted">Loudness is not available for this file.</p>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="btn btn-primary"
              onClick={normalise}
              disabled={busy || measuring || !plan}
            >
              {busy ? "Working…" : "Normalise"}
            </button>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              WAV
            </span>
          </div>

          {result ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <audio controls src={result.url} className="w-full" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats
                  items={[
                    { label: "length", value: formatTime(result.duration) },
                    { label: "size", value: formatBytes(result.blob.size) },
                  ]}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => downloadBlob(result.blob, `${baseName(source.name)}-normalised.wav`)}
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
