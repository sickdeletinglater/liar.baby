"use client";

import { useState } from "react";
import { Field, Note, Stats } from "@/components/ui";
import { cn } from "@/lib/utils";

function normalizeHex(input: string): string | null {
  const value = input.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(value)) {
    return `#${value
      .split("")
      .map((character) => character + character)
      .join("")}`.toLowerCase();
  }
  if (/^[0-9a-f]{6}$/i.test(value)) return `#${value}`.toLowerCase();
  return null;
}

function channels(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [
    parseInt(value.slice(0, 2), 16) / 255,
    parseInt(value.slice(2, 4), 16) / 255,
    parseInt(value.slice(4, 6), 16) / 255,
  ];
}

function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first: string, second: string): number {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

type Check = {
  label: string;
  threshold: number;
  note: string;
};

const checks: Check[] = [
  { label: "AA normal", threshold: 4.5, note: "body text" },
  { label: "AAA normal", threshold: 7, note: "body text" },
  { label: "AA large", threshold: 3, note: "18pt or 14pt bold" },
  { label: "AAA large", threshold: 4.5, note: "18pt or 14pt bold" },
];

export default function ContrastChecker() {
  const [foreground, setForeground] = useState("#f5f2fb");
  const [background, setBackground] = useState("#07050c");
  const foregroundHex = normalizeHex(foreground);
  const backgroundHex = normalizeHex(background);
  const result =
    foregroundHex && backgroundHex
      ? {
          ratio: contrast(foregroundHex, backgroundHex),
          foreground: foregroundHex,
          background: backgroundHex,
        }
      : null;

  function swap() {
    setForeground(background);
    setBackground(foreground);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Foreground" hint={foregroundHex ? foregroundHex : "invalid"}>
          <div className="flex gap-2">
            <input
              type="color"
              aria-label="Foreground color picker"
              value={foregroundHex ?? "#f5f2fb"}
              onChange={(event) => setForeground(event.target.value)}
              className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-accent/20 bg-bg p-1"
            />
            <input
              className="field font-mono uppercase"
              value={foreground}
              onChange={(event) => setForeground(event.target.value)}
              spellCheck={false}
              aria-label="Foreground hex color"
              placeholder="#f5f2fb"
            />
          </div>
        </Field>

        <Field label="Background" hint={backgroundHex ? backgroundHex : "invalid"}>
          <div className="flex gap-2">
            <input
              type="color"
              aria-label="Background color picker"
              value={backgroundHex ?? "#07050c"}
              onChange={(event) => setBackground(event.target.value)}
              className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-accent/20 bg-bg p-1"
            />
            <input
              className="field font-mono uppercase"
              value={background}
              onChange={(event) => setBackground(event.target.value)}
              spellCheck={false}
              aria-label="Background hex color"
              placeholder="#07050c"
            />
          </div>
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className="btn px-3 py-1.5 text-xs" onClick={swap}>
          Swap
        </button>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          hex colors
        </span>
      </div>

      {result ? (
        <>
          <div
            className="mt-5 rounded-2xl border border-line p-6"
            style={{ backgroundColor: result.background, color: result.foreground }}
          >
            <p className="text-2xl font-medium tracking-tight">Large text looks like this.</p>
            <p className="mt-3 text-sm leading-relaxed">
              Normal text is the paragraph you are reading now. Good contrast keeps it readable
              for more people, in more light, on more screens.
            </p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] opacity-70">
              preview · {result.foreground} on {result.background}
            </p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {checks.map((check) => {
              const pass = result.ratio >= check.threshold;
              return (
                <div
                  key={check.label}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border px-4 py-3",
                    pass
                      ? "border-emerald-400/25 bg-emerald-400/[0.06]"
                      : "border-red-400/25 bg-red-400/[0.06]",
                  )}
                >
                  <div>
                    <p className="text-sm text-ink">{check.label}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{check.note}</p>
                  </div>
                  <span
                    className={cn(
                      "font-mono text-[10px] uppercase tracking-[0.14em]",
                      pass ? "text-emerald-300" : "text-red-300",
                    )}
                  >
                    {pass ? "pass" : "fail"}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-baseline gap-2">
            <span className="font-mono text-2xl text-ink">{result.ratio.toFixed(2)}:1</span>
            <span className="text-xs text-muted">contrast ratio</span>
          </div>

          <div className="mt-4">
            <Stats
              items={[
                { label: "foreground", value: result.foreground },
                { label: "background", value: result.background },
                { label: "target", value: "4.5:1 AA" },
              ]}
            />
          </div>
        </>
      ) : (
        <div className="mt-5">
          <Note>Enter a valid color for both.</Note>
        </div>
      )}
    </div>
  );
}
