"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DropZone, Field, Note, Segmented, Stats } from "@/components/ui";
import { AUDIO_ACCEPT, decodeAudioFile, formatTime, wavBlob } from "@/lib/audio/tools";
import { playBuffer, remixChannels, type ChannelMode } from "@/lib/audio/edit";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; channels: number; duration: number };

export default function StereoChannels() {
  const [source, setSource] = useState<Source | null>(null);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [mode, setMode] = useState<ChannelMode>("swap");
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const stopRef = useRef<(() => void) | null>(null);

  const output = useMemo(() => (buffer ? remixChannels(buffer, mode) : null), [buffer, mode]);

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
      setBuffer(decoded);
      setSource({
        name: file.name,
        size: file.size,
        channels: decoded.numberOfChannels,
        duration: decoded.duration,
      });
    } catch {
      setError("This file could not be decoded as audio. Try MP3, WAV, M4A, AAC or OGG.");
      setBuffer(null);
      setSource(null);
    } finally {
      setBusy(false);
    }
  }

  function play() {
    if (!output) return;
    stop();
    stopRef.current = playBuffer(output, () => {
      stopRef.current = null;
      setPlaying(false);
    });
    setPlaying(true);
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

      {source && buffer && output ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{source.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                {formatTime(source.duration)} · {source.channels} ch · {formatBytes(source.size)}
              </p>
            </div>
            <button
              type="button"
              className="btn px-2 py-1 text-xs"
              onClick={() => {
                stop();
                setBuffer(null);
                setSource(null);
              }}
            >
              Clear
            </button>
          </div>

          <div className="mt-5">
            <Field label="Channel mode" hint={source.channels === 1 ? "source is mono" : undefined}>
              <Segmented
                label="Channel mode"
                value={mode}
                onChange={(value) => {
                  stop();
                  setMode(value);
                }}
                options={[
                  { value: "swap", label: "Swap L/R" },
                  { value: "left", label: "Left only" },
                  { value: "right", label: "Right only" },
                  { value: "mono", label: "Mono mix" },
                ]}
              />
            </Field>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button type="button" className="btn" onClick={playing ? stop : play}>
              {playing ? "Stop" : "Preview"}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => downloadBlob(wavBlob(output), `${baseName(source.name)}-${mode}.wav`)}
            >
              Download WAV
            </button>
          </div>

          <div className="mt-4">
            <Stats
              items={[
                { label: "in", value: `${source.channels} ch` },
                { label: "out", value: `${output.numberOfChannels} ch` },
                { label: "length", value: formatTime(output.duration) },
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
