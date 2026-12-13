"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Slider, Stats } from "@/components/ui";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";
import { shiftAudio } from "@/lib/audio/pitch";
import { encodeWav } from "@/lib/audio/wav";

type Info = {
  name: string;
  size: number;
  duration: number;
};

function time(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

function db(value: number): string {
  return `${value > 0 ? "+" : ""}${value} dB`;
}

export default function AudioEditor() {
  const [info, setInfo] = useState<Info | null>(null);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [pitch, setPitch] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [bass, setBass] = useState(0);
  const [treble, setTreble] = useState(0);
  const [volume, setVolume] = useState(0);
  const [fadeIn, setFadeIn] = useState(0);
  const [fadeOut, setFadeOut] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [preview, setPreview] = useState("");
  const [output, setOutput] = useState<{ blob: Blob; duration: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const previewRef = useRef("");

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  function clearPreview() {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = "";
    setPreview("");
    setOutput(null);
  }

  async function load(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    setBusy(true);
    clearPreview();
    try {
      const context = new AudioContext();
      let decoded: AudioBuffer;
      try {
        decoded = await context.decodeAudioData(await file.arrayBuffer());
      } finally {
        await context.close();
      }
      setBuffer(decoded);
      setInfo({
        name: file.name,
        size: file.size,
        duration: decoded.duration,
      });
      setPitch(0);
      setSpeed(1);
      setBass(0);
      setTreble(0);
      setVolume(0);
      setFadeIn(0);
      setFadeOut(0);
      setTrimStart(0);
      setTrimEnd(decoded.duration);
    } catch {
      setBuffer(null);
      setInfo(null);
      setError("This file could not be decoded as audio. Try MP3, WAV, M4A, AAC or OGG.");
    } finally {
      setBusy(false);
    }
  }

  async function render() {
    if (!buffer || !info) return;
    const start = Math.min(Math.max(0, trimStart), buffer.duration);
    const end = Math.min(Math.max(start + 0.05, trimEnd), buffer.duration);

    if (end - start < 0.05) {
      setError("Choose a trim range of at least 0.05 seconds.");
      return;
    }

    const speedValue = Math.max(0.5, Math.min(2, speed));
    const sourceDuration = end - start;
    const expectedDuration = sourceDuration / speedValue;

    if (!Number.isFinite(expectedDuration) || expectedDuration <= 0) {
      setError("These settings do not produce a valid audio length.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 20));
      const channels = Math.min(2, Math.max(1, buffer.numberOfChannels));
      const from = Math.max(0, Math.floor(start * buffer.sampleRate));
      const to = Math.min(buffer.length, Math.ceil(end * buffer.sampleRate));
      const trimmed = Array.from({ length: channels }, (_, channel) =>
        buffer.getChannelData(channel).slice(from, to),
      );
      const processed = shiftAudio(trimmed, buffer.sampleRate, pitch, speedValue);
      const frames = processed[0]?.length ?? 0;
      if (!frames) throw new Error("Empty audio");
      const duration = frames / buffer.sampleRate;
      const offline = new OfflineAudioContext(channels, frames, buffer.sampleRate);
      const processedBuffer = offline.createBuffer(channels, frames, buffer.sampleRate);
      processed.forEach((channel, index) => processedBuffer.getChannelData(index).set(channel));

      const source = offline.createBufferSource();
      source.buffer = processedBuffer;

      const bassNode = offline.createBiquadFilter();
      bassNode.type = "lowshelf";
      bassNode.frequency.value = 200;
      bassNode.gain.value = bass;

      const trebleNode = offline.createBiquadFilter();
      trebleNode.type = "highshelf";
      trebleNode.frequency.value = 3200;
      trebleNode.gain.value = treble;

      const volumeNode = offline.createGain();
      volumeNode.gain.value = Math.pow(10, volume / 20);

      const fadeNode = offline.createGain();
      const inTime = Math.min(Math.max(0, fadeIn), duration / 2);
      const outTime = Math.min(Math.max(0, fadeOut), duration / 2);

      fadeNode.gain.setValueAtTime(inTime > 0 ? 0 : 1, 0);
      if (inTime > 0) fadeNode.gain.linearRampToValueAtTime(1, inTime);
      fadeNode.gain.setValueAtTime(1, Math.max(inTime, duration - outTime));
      if (outTime > 0) fadeNode.gain.linearRampToValueAtTime(0, duration);

      source
        .connect(bassNode)
        .connect(trebleNode)
        .connect(volumeNode)
        .connect(fadeNode)
        .connect(offline.destination);

      source.start(0);

      const rendered = await offline.startRendering();
      const blob = encodeWav(rendered);
      const url = URL.createObjectURL(blob);

      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      previewRef.current = url;
      setPreview(url);
      setOutput({ blob, duration: rendered.duration });
    } catch {
      setError("The audio could not be rendered. Try a shorter file or a smaller trim range.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    clearPreview();
    setBuffer(null);
    setInfo(null);
    setPitch(0);
    setSpeed(1);
    setBass(0);
    setTreble(0);
    setVolume(0);
    setFadeIn(0);
    setFadeOut(0);
    setTrimStart(0);
    setTrimEnd(0);
    setError("");
  }

  const duration = info?.duration ?? 0;
  const endMax = Math.max(0.1, duration);

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac,.opus"
        onFiles={load}
        compact={Boolean(info)}
        title="Drop an audio file"
        hint="MP3, WAV, M4A, AAC, OGG, FLAC"
      />

      {info ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{info.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                {formatBytes(info.size)} · {time(info.duration)}
              </p>
            </div>
            <button type="button" className="btn px-2 py-1 text-xs" onClick={reset} disabled={busy}>
              Clear
            </button>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Slider
              label="Pitch"
              value={pitch}
              min={-12}
              max={12}
              onChange={setPitch}
              display={`${pitch > 0 ? "+" : ""}${pitch} st`}
            />
            <Slider
              label="Speed"
              value={speed}
              min={0.5}
              max={2}
              step={0.05}
              onChange={setSpeed}
              display={`${speed.toFixed(2)}×`}
            />
            <Slider
              label="Bass"
              value={bass}
              min={-12}
              max={12}
              onChange={setBass}
              display={db(bass)}
            />
            <Slider
              label="Treble"
              value={treble}
              min={-12}
              max={12}
              onChange={setTreble}
              display={db(treble)}
            />
            <Slider
              label="Volume"
              value={volume}
              min={-18}
              max={12}
              onChange={setVolume}
              display={db(volume)}
            />
            <Slider
              label="Fade in"
              value={fadeIn}
              min={0}
              max={5}
              step={0.1}
              onChange={setFadeIn}
              display={`${fadeIn.toFixed(1)} s`}
            />
            <Slider
              label="Fade out"
              value={fadeOut}
              min={0}
              max={5}
              step={0.1}
              onChange={setFadeOut}
              display={`${fadeOut.toFixed(1)} s`}
            />
            <Slider
              label="Trim start"
              value={trimStart}
              min={0}
              max={Math.max(0, duration - 0.05)}
              step={0.1}
              onChange={(value) => setTrimStart(Math.min(value, Math.max(0, trimEnd - 0.05)))}
              display={`${trimStart.toFixed(1)} s`}
            />
            <Slider
              label="Trim end"
              value={trimEnd}
              min={0.05}
              max={endMax}
              step={0.1}
              onChange={(value) => setTrimEnd(Math.max(value, Math.min(duration, trimStart + 0.05)))}
              display={`${trimEnd.toFixed(1)} s`}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-primary" onClick={render} disabled={busy}>
              {busy ? "Rendering…" : "Preview"}
            </button>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              WAV
            </p>
          </div>

          {preview && output ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <audio controls src={preview} className="w-full" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats
                  items={[
                    { label: "length", value: time(output.duration) },
                    { label: "size", value: formatBytes(output.blob.size) },
                  ]}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    downloadBlob(output.blob, `${baseName(info.name)}-edited.wav`)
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
