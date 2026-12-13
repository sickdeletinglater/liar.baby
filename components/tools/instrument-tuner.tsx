"use client";

import { useEffect, useRef, useState } from "react";
import { Note, Stats } from "@/components/ui";
import { formatDb } from "@/lib/audio/tools";

const NOTES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];

type Reading = {
  frequency: number;
  note: string;
  octave: number;
  cents: number;
};

function autoCorrelate(samples: Float32Array, sampleRate: number): number {
  const size = samples.length;
  let energy = 0;
  for (let index = 0; index < size; index += 1) energy += samples[index] * samples[index];
  const rms = Math.sqrt(energy / size);
  if (rms < 0.008) return -1;

  let start = 0;
  let end = size - 1;
  const threshold = 0.2;
  for (let index = 0; index < size / 2; index += 1) {
    if (Math.abs(samples[index]) < threshold) {
      start = index;
      break;
    }
  }
  for (let index = 1; index < size / 2; index += 1) {
    if (Math.abs(samples[size - index]) < threshold) {
      end = size - index;
      break;
    }
  }

  const window = samples.slice(start, end);
  if (window.length < 64) return -1;

  const correlation = new Float32Array(window.length);
  for (let lag = 0; lag < window.length; lag += 1) {
    let sum = 0;
    for (let index = 0; index < window.length - lag; index += 1) {
      sum += window[index] * window[index + lag];
    }
    correlation[lag] = sum;
  }

  let offset = 0;
  while (offset + 1 < correlation.length && correlation[offset] > correlation[offset + 1]) {
    offset += 1;
  }

  let best = -1;
  let position = -1;
  for (let index = offset; index < correlation.length; index += 1) {
    if (correlation[index] > best) {
      best = correlation[index];
      position = index;
    }
  }
  if (position < 1 || position >= correlation.length - 1) return -1;

  const left = correlation[position - 1];
  const middle = correlation[position];
  const right = correlation[position + 1];
  const curve = (left + right - 2 * middle) / 2;
  const slope = (right - left) / 2;
  const refined = curve ? position - slope / (2 * curve) : position;
  const frequency = sampleRate / refined;
  return frequency > 40 && frequency < 2000 ? frequency : -1;
}

function readingFor(frequency: number): Reading {
  const midi = Math.round(69 + 12 * Math.log2(frequency / 440));
  const exact = 440 * 2 ** ((midi - 69) / 12);
  const cents = Math.round(1200 * Math.log2(frequency / exact));
  return {
    frequency,
    note: NOTES[((midi % 12) + 12) % 12],
    octave: Math.floor(midi / 12) - 1,
    cents,
  };
}

export default function InstrumentTuner() {
  const [listening, setListening] = useState(false);
  const [reading, setReading] = useState<Reading | null>(null);
  const [level, setLevel] = useState(-Infinity);
  const [error, setError] = useState("");

  const context = useRef<AudioContext | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const buffer = useRef<Float32Array<ArrayBuffer> | null>(null);
  const frame = useRef(0);
  const history = useRef<number[]>([]);
  const lastPaint = useRef(0);

  useEffect(() => () => stop(), []);

  function stop() {
    cancelAnimationFrame(frame.current);
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    analyser.current = null;
    buffer.current = null;
    void context.current?.close();
    context.current = null;
    history.current = [];
    setListening(false);
    setReading(null);
    setLevel(-Infinity);
  }

  async function start() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser does not give access to a microphone.");
      return;
    }
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      const audio = new AudioContext();
      await audio.resume();
      const node = audio.createAnalyser();
      node.fftSize = 4096;
      audio.createMediaStreamSource(media).connect(node);
      context.current = audio;
      stream.current = media;
      analyser.current = node;
      buffer.current = new Float32Array(node.fftSize);
      setListening(true);
      frame.current = requestAnimationFrame(tick);
    } catch (cause) {
      const denied = cause instanceof DOMException && cause.name === "NotAllowedError";
      setError(
        denied
          ? "Microphone access was blocked. Allow it in the browser and try again."
          : "No microphone was found. Connect one and try again.",
      );
      stop();
    }
  }

  function tick(time: number) {
    const node = analyser.current;
    const data = buffer.current;
    if (!node || !data) return;

    node.getFloatTimeDomainData(data);

    if (time - lastPaint.current > 70) {
      lastPaint.current = time;
      let energy = 0;
      for (let index = 0; index < data.length; index += 1) energy += data[index] * data[index];
      const rms = Math.sqrt(energy / data.length);
      setLevel(rms > 0 ? 20 * Math.log10(rms) : -Infinity);

      const frequency = autoCorrelate(data, node.context.sampleRate);
      if (frequency > 0) {
        history.current = [...history.current.slice(-4), frequency];
        const sorted = [...history.current].sort((a, b) => a - b);
        setReading(readingFor(sorted[Math.floor(sorted.length / 2)]));
      }
    }

    frame.current = requestAnimationFrame(tick);
  }

  const cents = reading?.cents ?? 0;
  const needle = Math.max(0, Math.min(100, 50 + cents));
  const inTune = Boolean(reading) && Math.abs(cents) <= 5;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={listening ? "btn" : "btn btn-primary"}
          onClick={() => (listening ? stop() : void start())}
        >
          {listening ? "Stop listening" : "Start tuner"}
        </button>
        <span className="text-xs text-muted">
          {listening ? "Play a note near the mic." : "The mic stays on until you stop it."}
        </span>
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-[var(--color-sunken)] p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label">Note</p>
            <p className="mt-1 font-display text-[64px] font-bold leading-none tracking-[-0.04em] text-ink">
              {reading ? `${reading.note}${reading.octave}` : "—"}
            </p>
          </div>
          <div className="text-right">
            <p className="label">Frequency</p>
            <p className="mt-1 font-mono text-lg text-ink">
              {reading ? `${reading.frequency.toFixed(1)} Hz` : "—"}
            </p>
            <p className={`mt-1 font-mono text-xs ${inTune ? "text-accent" : "text-muted"}`}>
              {reading ? `${cents > 0 ? "+" : ""}${cents} cents` : "no signal"}
            </p>
          </div>
        </div>

        <div className="relative mt-6 h-12">
          <div className="absolute inset-x-0 top-4 h-0.5 rounded bg-line" />
          {[-50, -25, 0, 25, 50].map((mark) => (
            <span
              key={mark}
              className="absolute top-7 -translate-x-1/2 font-mono text-[10px] text-muted"
              style={{ left: `${50 + mark}%` }}
            >
              {mark > 0 ? `+${mark}` : mark}
            </span>
          ))}
          <div
            className={`absolute top-1 h-7 w-1 -translate-x-1/2 rounded-full transition-[left] duration-150 ${
              inTune ? "bg-[var(--color-accent)]" : "bg-ink"
            }`}
            style={{ left: `${needle}%` }}
          />
          <div className="absolute left-1/2 top-0 h-3 w-px -translate-x-1/2 bg-accent/60" />
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between">
            <span className="label">Input level</span>
            <span className="font-mono text-[11px] text-muted">{formatDb(level)}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-100"
              style={{ width: `${Math.max(0, Math.min(100, (level + 60) * 1.6))}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "reference", value: "A4 = 440 Hz" },
            { label: "range", value: "40–2000 Hz" },
          ]}
        />
      </div>

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
