"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Slider, Stats } from "@/components/ui";
import {
  AUDIO_ACCEPT,
  audioContext,
  channelsOf,
  decodeAudioFile,
  drawWaveform,
  extractPeaks,
  formatTime,
  renderAudio,
  wavBlob,
} from "@/lib/audio/tools";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; duration: number; sampleRate: number; channels: number };
type Result = { blob: Blob; url: string; duration: number };

export default function AudioTrimmer() {
  const [source, setSource] = useState<Source | null>(null);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [fadeIn, setFadeIn] = useState(0);
  const [fadeOut, setFadeOut] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const waveRef = useRef<HTMLCanvasElement>(null);
  const resultUrl = useRef("");
  const playback = useRef<AudioBufferSourceNode | null>(null);

  useEffect(
    () => () => {
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
      try {
        playback.current?.stop();
      } catch {
        playback.current = null;
      }
    },
    [],
  );

  useEffect(() => {
    if (!buffer || !waveRef.current) return;
    drawWaveform(waveRef.current, extractPeaks(channelsOf(buffer), 720), {
      width: 960,
      height: 144,
      color: "#a855f7",
    });
  }, [buffer]);

  function stopPlayback() {
    try {
      playback.current?.stop();
    } catch {
      playback.current = null;
    }
    playback.current = null;
    setPlaying(false);
  }

  function releaseResult() {
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    resultUrl.current = "";
    setResult(null);
  }

  async function load(files: File[]) {
    const file = files[0];
    if (!file) return;
    setBusy(true);
    setError("");
    stopPlayback();
    releaseResult();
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
      setStart(0);
      setEnd(decoded.duration);
      setFadeIn(0);
      setFadeOut(0);
    } catch {
      setError("This file could not be decoded as audio. Try MP3, WAV, M4A, AAC or OGG.");
      setBuffer(null);
      setSource(null);
    } finally {
      setBusy(false);
    }
  }

  function playSelection() {
    if (!buffer) return;
    stopPlayback();
    const context = audioContext();
    void context.resume();
    const sourceNode = context.createBufferSource();
    sourceNode.buffer = buffer;
    sourceNode.connect(context.destination);
    sourceNode.onended = () => {
      setPlaying(false);
      playback.current = null;
    };
    playback.current = sourceNode;
    sourceNode.start(0, start, Math.max(0.02, end - start));
    setPlaying(true);
  }

  async function render() {
    if (!buffer) return;
    setBusy(true);
    setError("");
    try {
      const rendered = await renderAudio(buffer, { start, end, fadeIn, fadeOut });
      const blob = wavBlob(rendered);
      releaseResult();
      const url = URL.createObjectURL(blob);
      resultUrl.current = url;
      setResult({ blob, url, duration: rendered.duration });
    } catch {
      setError("The trimmed file could not be written. Try a shorter selection.");
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    stopPlayback();
    releaseResult();
    setBuffer(null);
    setSource(null);
    setError("");
  }

  const duration = source?.duration ?? 0;
  const selection = Math.max(0, end - start);
  const fadeMax = Math.min(5, Math.max(0, selection / 2));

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

          <div className="relative mt-5 overflow-hidden rounded-lg border border-line bg-bg">
            <canvas ref={waveRef} aria-label="Audio waveform" className="h-36 w-full" />
            <div
              className="pointer-events-none absolute inset-y-0 border-x border-accent bg-accent/10"
              style={{
                left: `${duration ? (start / duration) * 100 : 0}%`,
                width: `${duration ? (selection / duration) * 100 : 0}%`,
              }}
            />
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Slider
              label="Start"
              value={start}
              min={0}
              max={Math.max(0, end - 0.05)}
              step={0.01}
              onChange={(value) => setStart(Math.min(value, Math.max(0, end - 0.05)))}
              display={`${start.toFixed(2)} s`}
            />
            <Slider
              label="End"
              value={end}
              min={Math.min(duration, 0.05)}
              max={duration}
              step={0.01}
              onChange={(value) => setEnd(Math.max(value, Math.min(duration, start + 0.05)))}
              display={`${end.toFixed(2)} s`}
            />
            <Slider
              label="Fade in"
              value={fadeIn}
              min={0}
              max={Math.max(0.1, fadeMax)}
              step={0.1}
              onChange={(value) => setFadeIn(Math.min(value, fadeMax))}
              display={`${fadeIn.toFixed(1)} s`}
            />
            <Slider
              label="Fade out"
              value={fadeOut}
              min={0}
              max={Math.max(0.1, fadeMax)}
              step={0.1}
              onChange={(value) => setFadeOut(Math.min(value, fadeMax))}
              display={`${fadeOut.toFixed(1)} s`}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button type="button" className="btn" onClick={playing ? stopPlayback : playSelection}>
              {playing ? "Stop" : "Play selection"}
            </button>
            <button type="button" className="btn btn-primary" onClick={render} disabled={busy}>
              {busy ? "Working…" : "Preview"}
            </button>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {selection.toFixed(2)} s selected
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
                  onClick={() => downloadBlob(result.blob, `${baseName(source.name)}-trimmed.wav`)}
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
