"use client";

import { useRef, useState } from "react";
import { Stats } from "@/components/ui";

const MAX_TAPS = 8;
const RESET_AFTER = 2500;

export default function TapTempo() {
  const [taps, setTaps] = useState<number[]>([]);
  const [bpm, setBpm] = useState(0);
  const last = useRef(0);

  function tap() {
    const now = performance.now();
    const tooLate = last.current && now - last.current > RESET_AFTER;
    last.current = now;

    setTaps((previous) => {
      const next = [...(tooLate ? [] : previous), now].slice(-MAX_TAPS);

      if (next.length < 2) {
        setBpm(0);
        return next;
      }

      const span = next[next.length - 1] - next[0];
      const average = span / (next.length - 1);
      setBpm(average > 0 ? Math.round(60000 / average) : 0);
      return next;
    });
  }

  function reset() {
    last.current = 0;
    setTaps([]);
    setBpm(0);
  }

  return (
    <div className="card p-5 sm:p-6">
      <button
        type="button"
        onClick={tap}
        className="flex min-h-48 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-sunken text-center transition-colors hover:border-[var(--color-line-strong)] active:bg-[var(--color-hover)]"
      >
        <span className="font-display text-[clamp(2.5rem,12vw,4.5rem)] font-bold leading-none text-ink tabular-nums">
          {bpm || "--"}
        </span>
        <span className="text-[12.5px] font-medium text-muted">{bpm ? "beats per minute" : "Tap to start"}</span>
      </button>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "taps", value: String(taps.length) },
            { label: "bpm", value: bpm ? String(bpm) : "0" },
          ]}
        />
        <div className="flex gap-2">
          <button type="button" className="btn" onClick={reset} disabled={!taps.length}>
            Reset
          </button>
        </div>
      </div>

      <p className="mt-4 text-[12.5px] leading-relaxed text-muted">
        Tap the button 4 times or more to find the tempo. A pause of more than 2.5 seconds starts a new
        count.
      </p>
    </div>
  );
}
