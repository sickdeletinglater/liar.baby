"use client";

import { useMemo, useState } from "react";
import { CopyButton, Note } from "@/components/ui";
import { harmonyModes, type HarmonyMode } from "@/lib/colour/data";
import {
  closestName,
  harmony,
  parseColour,
  randomHex,
  readableText,
  rgbToHex,
  shade,
  tint,
} from "@/lib/colour/core";
import { copyText } from "@/lib/utils";

function buildPalette(hex: string, mode: HarmonyMode): string[] {
  const colors = harmony(hex, mode).map((entry) => entry.hex);
  const fillers = [tint(hex, 0.28), shade(hex, 0.22), tint(hex, 0.5), shade(hex, 0.42)];
  const result = [...colors];
  for (const filler of fillers) {
    if (result.length >= 5) break;
    if (!result.includes(filler)) result.push(filler);
  }
  return result.slice(0, 5);
}

export default function PaletteGenny() {
  const [base, setBase] = useState("#a855f7");
  const [mode, setMode] = useState<HarmonyMode>("analogous");
  const [copied, setCopied] = useState("");

  const rgb = parseColour(base);
  const hex = useMemo(() => (rgb ? rgbToHex(...rgb) : ""), [rgb]);
  const palette = useMemo(() => (hex ? buildPalette(hex, mode) : []), [hex, mode]);
  const selected = harmonyModes.find((item) => item.id === mode) ?? harmonyModes[0];

  async function copyColor(color: string) {
    if (await copyText(color)) setCopied(color);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[120px_1fr_1fr]">
        <div className="space-y-1.5">
          <span className="label">Seed</span>
          <input
            type="color"
            className="h-10 w-full cursor-pointer rounded-xl border border-line bg-bg p-1"
            value={hex || "#a855f7"}
            onChange={(event) => setBase(event.target.value)}
            aria-label="Seed colour"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="palette-base" className="label">
            Base colour
          </label>
          <input
            id="palette-base"
            className="field font-mono"
            value={base}
            onChange={(event) => setBase(event.target.value)}
            aria-label="Base colour value"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="palette-mode" className="label">
            Harmony
          </label>
          <select
            id="palette-mode"
            className="field"
            value={mode}
            onChange={(event) => setMode(event.target.value as HarmonyMode)}
          >
            {harmonyModes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!hex ? (
        <div className="mt-4">
          <Note>Enter a hex, RGB or HSL colour.</Note>
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">{selected.name} palette</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn"
                onClick={() => setBase(randomHex())}
              >
                Shuffle
              </button>
              <CopyButton value={palette.join(", ")} label="Copy all" />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {palette.map((color, index) => (
              <button
                key={`${color}-${index}`}
                type="button"
                className="overflow-hidden rounded-xl border border-line text-left transition-transform hover:scale-[1.02]"
                onClick={() => void copyColor(color)}
                aria-label={`Copy ${color}`}
              >
                <div
                  className="flex min-h-28 flex-col justify-end p-3"
                  style={{ backgroundColor: color, color: readableText(color) }}
                >
                  <span className="text-[11px] font-medium">{closestName(color)}</span>
                  <span className="mt-1 font-mono text-xs">{color}</span>
                </div>
                <div className="bg-bg/60 px-3 py-2 text-[10px] text-muted">
                  {copied === color ? "Copied" : `Colour ${index + 1}`}
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
