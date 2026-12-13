"use client";

import { useEffect, useRef, useState } from "react";
import { CopyButton, Segmented, Slider, Stats } from "@/components/ui";
import { decode, encode, looksLikeMorse, timings } from "@/lib/text/morse";
import { downloadText } from "@/lib/utils";

type Mode = "encode" | "decode";

const MODES: { value: Mode; label: string }[] = [
  { value: "encode", label: "Encode" },
  { value: "decode", label: "Decode" },
];

const SAMPLE = "SOS";

export default function MorseCode() {
  const [input, setInput] = useState(SAMPLE);
  const [mode, setMode] = useState<Mode>("encode");
  const [wpm, setWpm] = useState(15);
  const [playing, setPlaying] = useState(false);

  const audio = useRef<AudioContext | null>(null);
  const timer = useRef<number | null>(null);

  const output = mode === "encode" ? encode(input) : decode(input);
  const morse = mode === "encode" ? output : input;
  const canPlay = Boolean(morse.trim()) && looksLikeMorse(morse);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
      void audio.current?.close();
    },
    [],
  );

  function stop() {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    if (audio.current) {
      void audio.current.close();
      audio.current = null;
    }
    setPlaying(false);
  }

  async function play() {
    if (!canPlay) return;
    if (playing) {
      stop();
      return;
    }

    const context = new AudioContext();
    await context.resume();
    const sequence = timings(morse, wpm);
    let at = context.currentTime + 0.08;

    for (const step of sequence) {
      if (step.on) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = 620;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.16, at + 0.005);
        gain.gain.setValueAtTime(0.16, at + step.ms / 1000 - 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + step.ms / 1000);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(at);
        oscillator.stop(at + step.ms / 1000 + 0.01);
      }
      at += step.ms / 1000;
    }

    audio.current = context;
    setPlaying(true);
    timer.current = window.setTimeout(
      () => {
        stop();
      },
      Math.max(300, (at - context.currentTime) * 1000 + 150),
    );
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">{mode === "encode" ? "Text" : "Morse"}</span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => {
              setMode("encode");
              setInput(SAMPLE);
            }}
          >
            Sample
          </button>
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => setInput("")}
            disabled={!input}
          >
            Clear
          </button>
          <button
            type="button"
            className="btn px-2 py-1 text-[11px]"
            onClick={() => downloadText(output, "morse.txt")}
            disabled={!output}
          >
            Download
          </button>
          <CopyButton value={output} label="Copy" className="px-2 py-1 text-[11px]" />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Segmented
          label="Morse mode"
          value={mode}
          onChange={setMode}
          options={MODES}
        />
        <div className="min-w-52 flex-1">
          <Slider label="Speed" value={wpm} min={5} max={35} onChange={setWpm} display={`${wpm} WPM`} />
        </div>
        <button type="button" className="btn btn-primary" onClick={() => void play()} disabled={!canPlay}>
          {playing ? "Stop" : "Play"}
        </button>
      </div>

      <textarea
        className="field mt-3 min-h-40 w-full resize-y font-mono text-sm leading-relaxed"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder={mode === "encode" ? "Type text to encode." : "Type dots, dashes and slashes."}
        aria-label={mode === "encode" ? "Text to encode" : "Morse code to decode"}
        spellCheck={false}
      />

      <div className="mt-5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="label">{mode === "encode" ? "Morse" : "Text"}</span>
        </div>
        <div
          className="mt-2 min-h-24 whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-4 font-mono text-sm leading-loose text-ink"
          aria-live="polite"
        >
          {output || <span className="text-muted">The result appears here.</span>}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "characters", value: input.length.toLocaleString() },
            { label: "words", value: (input.trim() ? input.trim().split(/\s+/).length : 0).toLocaleString() },
            { label: "speed", value: `${wpm} WPM` },
          ]}
        />
      </div>

    </div>
  );
}
