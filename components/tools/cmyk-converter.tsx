"use client";

import { useState } from "react";
import { CopyButton, Field, Note } from "@/components/ui";
import { hexToRgb, formatRgb, normaliseHex, rgbToHex } from "@/lib/colour/core";

type Cmyk = [number, number, number, number];

function toCmyk(hex: string): Cmyk | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb;
  const key = 1 - Math.max(r, g, b) / 255;
  if (key === 1) return [0, 0, 0, 100];
  const channel = (value: number) => Math.round(((1 - value / 255 - key) / (1 - key)) * 100);
  return [channel(r), channel(g), channel(b), Math.round(key * 100)];
}

function toHex(cmyk: Cmyk): string {
  const [c, m, y, k] = cmyk.map((value) => Math.min(100, Math.max(0, value)) / 100);
  return rgbToHex(255 * (1 - c) * (1 - k), 255 * (1 - m) * (1 - k), 255 * (1 - y) * (1 - k));
}

const labels = ["Cyan", "Magenta", "Yellow", "Key"] as const;

export default function CmykConverter() {
  const [hex, setHex] = useState("#c9f158");
  const cmyk = toCmyk(hex);
  const valid = cmyk !== null;
  const swatch = valid ? normaliseHex(hex) : "#c9f158";

  function update(field: number, value: number) {
    const next = [...(cmyk ?? [0, 0, 0, 0])] as Cmyk;
    next[field] = Math.min(100, Math.max(0, value));
    setHex(toHex(next));
  }

  const css = cmyk ? `cmyk(${cmyk.map((value) => `${value}%`).join(", ")})` : "";

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-5">
          <Field label="Colour value" hint="HEX or RGB">
            <div className="flex items-center gap-2">
              <input
                type="color"
                className="h-9 w-10 cursor-pointer rounded-lg border border-line bg-bg p-1"
                value={swatch}
                onChange={(event) => setHex(event.target.value)}
                aria-label="Pick a colour"
              />
              <input
                className="field flex-1 font-mono text-sm uppercase"
                value={hex}
                spellCheck={false}
                onChange={(event) => setHex(event.target.value)}
                placeholder="#c9f158"
                aria-label="Colour value"
              />
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {labels.map((label, index) => (
              <label key={label} className="space-y-1.5">
                <span className="label">{label}</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    className="field min-w-0 px-2 py-1.5 font-mono text-xs"
                    min={0}
                    max={100}
                    value={cmyk ? cmyk[index] : ""}
                    onChange={(event) => update(index, Number(event.target.value))}
                    aria-label={label}
                  />
                  <span className="text-[11px] text-muted">%</span>
                </div>
              </label>
            ))}
          </div>

          <div className="divide-y divide-line border-y border-line">
            {[
              { label: "CMYK", value: css },
              { label: "HEX", value: valid ? swatch : "" },
              { label: "RGB", value: valid ? formatRgb(hex) : "" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-4 py-3">
                <span className="w-12 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  {item.label}
                </span>
                <code className="min-w-0 flex-1 truncate font-mono text-sm text-ink/90">
                  {item.value || "—"}
                </code>
                <CopyButton value={item.value} className="px-2 py-1 text-[11px]" />
              </div>
            ))}
          </div>

          {!valid ? <Note>Enter a valid hex or rgb() colour.</Note> : null}
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-line bg-white p-6">
            <div
              className="h-32 rounded-lg border border-black/10"
              style={{ backgroundColor: swatch }}
              aria-label="CMYK preview on white paper"
            />
            <p className="mt-3 text-center font-mono text-[10px] text-black/50">
              preview on paper
            </p>
          </div>
          <p className="text-[12px] leading-relaxed text-muted">
            This is a naive conversion from sRGB. A real press profile needs the ink, stock and
            rendering intent, so treat these values as a starting point.
          </p>
        </div>
      </div>
    </div>
  );
}
