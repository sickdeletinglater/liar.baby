"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Field, Note, Stats } from "@/components/ui";
import { AUDIO_ACCEPT, decodeAudioFile, formatTime, wavBlob } from "@/lib/audio/tools";
import { resampleBuffer } from "@/lib/audio/edit";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

const RATES = [8000, 22050, 44100, 48000, 96000];

type Source = { name: string; size: number; duration: number; sampleRate: number; channels: number };
type Result = { blob: Blob; url: string; sampleRate: number };

export default function AudioResampler() {
  const [source, setSource] = useState<Source | null>(null);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [rate, setRate] = useState(48000);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const resultUrl = useRef("");

  useEffect(
    () => () => {
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    },
    [],
  );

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
      setRate(RATES.includes(decoded.sampleRate) ? decoded.sampleRate : 48000);
      setSource({
        name: file.name,
        size: file.size,
        duration: decoded.duration,
        sampleRate: decoded.sampleRate,
        channels: decoded.numberOfChannels,
      });
    } catch {
      setError("This file could not be decoded as audio. Try MP3, WAV, M4A, AAC or OGG.");
      setBuffer(null);
      setSource(null);
    } finally {
      setBusy(false);
    }
  }

  async function convert() {
    if (!buffer) return;
    setBusy(true);
    setError("");
    clearResult();
    try {
      const rendered = await resampleBuffer(buffer, rate);
      const blob = wavBlob(rendered);
      const url = URL.createObjectURL(blob);
      resultUrl.current = url;
      setResult({ blob, url, sampleRate: rendered.sampleRate });
    } catch {
      setError("The file could not be resampled. Try a shorter file.");
    } finally {
      setBusy(false);
    }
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

      {source && buffer ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{source.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                {formatTime(source.duration)} · {source.sampleRate} Hz · {source.channels} ch ·{" "}
                {formatBytes(source.size)}
              </p>
            </div>
            <button
              type="button"
              className="btn px-2 py-1 text-xs"
              onClick={() => {
                clearResult();
                setBuffer(null);
                setSource(null);
              }}
            >
              Clear
            </button>
          </div>

          <div className="mt-5">
            <Field label="New sample rate">
              <div className="flex flex-wrap gap-1.5">
                {RATES.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={rate === value}
                    onClick={() => {
                      clearResult();
                      setRate(value);
                    }}
                    className={`min-h-9 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      rate === value
                        ? "border-accent bg-accent/15 text-ink"
                        : "border-line text-muted hover:text-ink"
                    }`}
                  >
                    {(value / 1000).toString()} kHz
                  </button>
                ))}
              </div>
            </Field>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-primary" onClick={() => void convert()} disabled={busy}>
              {busy ? "Working…" : `Resample to ${(rate / 1000).toString()} kHz`}
            </button>
            {rate === source.sampleRate ? (
              <span className="text-xs text-muted">This is the source rate. Pick another for a change.</span>
            ) : null}
          </div>

          {result ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <audio controls src={result.url} className="w-full" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats
                  items={[
                    { label: "from", value: `${source.sampleRate} Hz` },
                    { label: "to", value: `${result.sampleRate} Hz` },
                    { label: "file", value: formatBytes(result.blob.size) },
                  ]}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    downloadBlob(result.blob, `${baseName(source.name)}-${result.sampleRate / 1000}k.wav`)
                  }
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
