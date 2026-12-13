"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Slider, Stats } from "@/components/ui";
import { AUDIO_ACCEPT, decodeAudioFile, formatTime, wavBlob } from "@/lib/audio/tools";
import { joinBuffers, playBuffer } from "@/lib/audio/edit";
import { downloadBlob } from "@/lib/utils";

type Part = { id: number; name: string; buffer: AudioBuffer };

export default function AudioJoiner() {
  const [parts, setParts] = useState<Part[]>([]);
  const [gap, setGap] = useState(0);
  const [joined, setJoined] = useState<{ buffer: AudioBuffer; blob: Blob; url: string } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const nextId = useRef(1);
  const resultUrl = useRef("");
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(
    () => () => {
      stopRef.current?.();
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    },
    [],
  );

  const total = parts.reduce((seconds, part) => seconds + part.buffer.duration, 0);
  const withGaps = total + gap * Math.max(0, parts.length - 1);

  function stop() {
    stopRef.current?.();
    stopRef.current = null;
    setPlaying(false);
  }

  function clearJoined() {
    stop();
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    resultUrl.current = "";
    setJoined(null);
  }

  async function add(files: File[]) {
    setBusy(true);
    setError("");
    clearJoined();
    const added: Part[] = [];
    for (const file of files) {
      try {
        added.push({ id: nextId.current++, name: file.name, buffer: await decodeAudioFile(file) });
      } catch {
        setError(`${file.name} could not be decoded. It was skipped.`);
      }
    }
    setParts((current) => [...current, ...added]);
    setBusy(false);
  }

  function move(index: number, direction: -1 | 1) {
    setParts((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    clearJoined();
  }

  function remove(index: number) {
    setParts((current) => current.filter((_, position) => position !== index));
    clearJoined();
  }

  async function join() {
    if (!parts.length) return;
    setBusy(true);
    setError("");
    clearJoined();
    try {
      const buffer = await joinBuffers(
        parts.map((part) => part.buffer),
        gap,
      );
      const blob = wavBlob(buffer);
      const url = URL.createObjectURL(blob);
      resultUrl.current = url;
      setJoined({ buffer, blob, url });
    } catch {
      setError("The files could not be joined. Try fewer or shorter files.");
    } finally {
      setBusy(false);
    }
  }

  function play() {
    if (!joined) return;
    stop();
    stopRef.current = playBuffer(joined.buffer, () => {
      stopRef.current = null;
      setPlaying(false);
    });
    setPlaying(true);
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={AUDIO_ACCEPT}
        onFiles={add}
        multiple
        compact={parts.length > 0}
        title="Drop audio files or paste here"
        hint="They join in the order you add them"
      />

      {parts.length ? (
        <>
          <ol className="mt-4 space-y-2">
            {parts.map((part, index) => (
              <li
                key={part.id}
                className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2"
              >
                <span className="font-mono text-[11px] text-muted">{index + 1}</span>
                <span className="min-w-0 flex-1 truncate text-sm text-ink">{part.name}</span>
                <span className="font-mono text-[11px] text-muted">
                  {formatTime(part.buffer.duration)}
                </span>
                <button
                  type="button"
                  className="btn px-2 py-1 text-[11px]"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label={`Move ${part.name} up`}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="btn px-2 py-1 text-[11px]"
                  onClick={() => move(index, 1)}
                  disabled={index === parts.length - 1}
                  aria-label={`Move ${part.name} down`}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="btn px-2 py-1 text-[11px]"
                  onClick={() => remove(index)}
                  aria-label={`Remove ${part.name}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ol>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Slider
              label="Gap between files"
              value={gap}
              min={0}
              max={2}
              step={0.1}
              onChange={(value) => {
                setGap(value);
                clearJoined();
              }}
              display={`${gap.toFixed(1)} s`}
            />
            <Stats
              items={[
                { label: "files", value: String(parts.length) },
                { label: "length", value: formatTime(withGaps) },
              ]}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-primary" onClick={() => void join()} disabled={busy}>
              {busy ? "Working…" : "Join files"}
            </button>
            <button type="button" className="btn" onClick={() => setParts([])} disabled={busy}>
              Clear list
            </button>
          </div>
        </>
      ) : (
        <p className="mt-4 text-xs text-muted">Add two or more files. Nothing is uploaded.</p>
      )}

      {joined ? (
        <div className="mt-5 rounded-xl border border-line bg-bg p-3">
          <audio controls src={joined.url} className="w-full" />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "length", value: formatTime(joined.buffer.duration) },
                { label: "rate", value: `${joined.buffer.sampleRate} Hz` },
              ]}
            />
            <div className="flex gap-2">
              <button type="button" className="btn" onClick={playing ? stop : play}>
                {playing ? "Stop" : "Preview"}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => downloadBlob(joined.blob, "joined.wav")}
              >
                Download WAV
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
