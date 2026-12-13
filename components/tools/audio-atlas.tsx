"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Stats } from "@/components/ui";
import {
  AUDIO_ACCEPT,
  channelsOf,
  decodeAudioFile,
  drawSpectrogram,
  drawWaveform,
  extractPeaks,
  formatDb,
  formatTime,
  integratedLufs,
  peakDb,
  rmsDb,
} from "@/lib/audio/tools";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Atlas = {
  name: string;
  size: number;
  duration: number;
  sampleRate: number;
  channels: number;
  peak: number;
  rms: number;
  lufs: number;
  url: string;
};

export default function AudioAtlas() {
  const [atlas, setAtlas] = useState<Atlas | null>(null);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const waveRef = useRef<HTMLCanvasElement>(null);
  const spectroRef = useRef<HTMLCanvasElement>(null);
  const urlRef = useRef("");

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!buffer || !waveRef.current) return;
    drawWaveform(waveRef.current, extractPeaks(channelsOf(buffer), 520), {
      width: 960,
      height: 140,
      color: "#c084fc",
    });
    if (buffer.length >= 1024 && spectroRef.current) {
      drawSpectrogram(spectroRef.current, buffer, 640, 180);
    } else if (spectroRef.current) {
      const context = spectroRef.current.getContext("2d");
      context?.clearRect(0, 0, spectroRef.current.width, spectroRef.current.height);
    }
  }, [buffer]);

  async function load(files: File[]) {
    const file = files[0];
    if (!file) return;
    setBusy(true);
    setError("");
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    try {
      const decoded = await decodeAudioFile(file);
      const channels = channelsOf(decoded);
      const url = URL.createObjectURL(file);
      urlRef.current = url;
      setBuffer(decoded);
      setAtlas({
        name: file.name,
        size: file.size,
        duration: decoded.duration,
        sampleRate: decoded.sampleRate,
        channels: decoded.numberOfChannels,
        peak: peakDb(channels),
        rms: rmsDb(channels),
        lufs: integratedLufs(channels, decoded.sampleRate),
        url,
      });
    } catch {
      setError("This file could not be decoded as audio. Try MP3, WAV, M4A, AAC or OGG.");
      setBuffer(null);
      setAtlas(null);
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = "";
    setBuffer(null);
    setAtlas(null);
    setError("");
  }

  const report = atlas
    ? [
        `Audio Atlas`,
        `File: ${atlas.name}`,
        `Duration: ${formatTime(atlas.duration)}`,
        `Sample rate: ${atlas.sampleRate} Hz`,
        `Channels: ${atlas.channels}`,
        `Peak: ${formatDb(atlas.peak, "dBFS")}`,
        `RMS: ${formatDb(atlas.rms, "dBFS")}`,
        `Loudness: ${formatDb(atlas.lufs, "LUFS")}`,
      ].join("\n")
    : "";

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={AUDIO_ACCEPT}
        onFiles={load}
        compact={Boolean(atlas)}
        title="Drop an audio file or paste here"
        hint="MP3, WAV, M4A, AAC, OGG, FLAC"
      />

      {atlas ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{atlas.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                {formatBytes(atlas.size)} · {formatTime(atlas.duration)} · {atlas.channels} ch ·{" "}
                {atlas.sampleRate} Hz
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn px-2 py-1 text-xs"
                onClick={() => downloadBlob(new Blob([report], { type: "text/plain" }), `${baseName(atlas.name)}-atlas.txt`)}
              >
                Report
              </button>
              <button type="button" className="btn px-2 py-1 text-xs" onClick={clear}>
                Clear
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-line bg-bg p-2">
            <audio src={atlas.url} controls className="w-full" />
          </div>

          <div className="mt-5">
            <span className="label">Waveform</span>
            <canvas
              ref={waveRef}
              aria-label="Waveform"
              className="mt-2 h-36 w-full rounded-lg border border-line bg-bg"
            />
          </div>

          <div className="mt-5">
            <span className="label">Spectrogram</span>
            <canvas
              ref={spectroRef}
              aria-label="Spectrogram"
              className="mt-2 aspect-[32/9] w-full rounded-lg border border-line bg-bg"
            />
          </div>

          <div className="mt-5">
            <Stats
              items={[
                { label: "peak", value: formatDb(atlas.peak, "dBFS") },
                { label: "rms", value: formatDb(atlas.rms, "dBFS") },
                { label: "loudness", value: formatDb(atlas.lufs, "LUFS") },
                { label: "rate", value: `${atlas.sampleRate} Hz` },
                { label: "channels", value: `${atlas.channels}` },
                { label: "length", value: formatTime(atlas.duration) },
              ]}
            />
          </div>
        </>
      ) : null}

      {busy ? (
        <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-accent">
          Working…
        </p>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
