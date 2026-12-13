"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Stats } from "@/components/ui";
import { AUDIO_ACCEPT, decodeAudioFile, formatTime, wavBlob } from "@/lib/audio/tools";
import { playBuffer, reverseBuffer } from "@/lib/audio/edit";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; duration: number; sampleRate: number };

export default function AudioReverser() {
  const [source, setSource] = useState<Source | null>(null);
  const [reversed, setReversed] = useState<AudioBuffer | null>(null);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(
    () => () => {
      stopRef.current?.();
    },
    [],
  );

  function stop() {
    stopRef.current?.();
    stopRef.current = null;
    setPlaying(false);
  }

  async function load(files: File[]) {
    const file = files[0];
    if (!file) return;
    setBusy(true);
    setError("");
    stop();
    try {
      const decoded = await decodeAudioFile(file);
      setReversed(reverseBuffer(decoded));
      setSource({
        name: file.name,
        size: file.size,
        duration: decoded.duration,
        sampleRate: decoded.sampleRate,
      });
    } catch {
      setError("This file could not be decoded as audio. Try MP3, WAV, M4A, AAC or OGG.");
      setReversed(null);
      setSource(null);
    } finally {
      setBusy(false);
    }
  }

  function play() {
    if (!reversed) return;
    stop();
    stopRef.current = playBuffer(reversed, () => {
      stopRef.current = null;
      setPlaying(false);
    });
    setPlaying(true);
  }

  function clear() {
    stop();
    setReversed(null);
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

      {source && reversed ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{source.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                {formatTime(source.duration)} · {source.sampleRate} Hz
              </p>
            </div>
            <button type="button" className="btn px-2 py-1 text-xs" onClick={clear}>
              Clear
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button type="button" className="btn" onClick={playing ? stop : play}>
              {playing ? "Stop" : "Play reversed"}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => downloadBlob(wavBlob(reversed), `${baseName(source.name)}-reversed.wav`)}
            >
              Download WAV
            </button>
          </div>

          <div className="mt-4">
            <Stats
              items={[
                { label: "source", value: formatBytes(source.size) },
                { label: "length", value: formatTime(reversed.duration) },
                { label: "channels", value: String(reversed.numberOfChannels) },
              ]}
            />
          </div>
        </>
      ) : null}

      {busy ? <p className="mt-4 text-xs text-muted">Reading the file…</p> : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
