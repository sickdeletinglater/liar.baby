"use client";

import { useMemo, useState } from "react";
import { CopyButton, Note } from "@/components/ui";
import {
  closestName,
  contrastRatio,
  formatCmyk,
  formatHsl,
  formatRgb,
  harmony,
  hexToRgb,
  parseColour,
  readableText,
  rgbToHex,
  shade,
  tint,
} from "@/lib/colour/core";
import { copyText } from "@/lib/utils";

export default function ColourAtlas() {
  const [value, setValue] = useState("#a855f7");
  const [copied, setCopied] = useState("");

  const rgb = parseColour(value);
  const hex = useMemo(() => (rgb ? rgbToHex(...rgb) : ""), [rgb]);
  const name = useMemo(() => (hex ? closestName(hex) : ""), [hex]);
  const tints = useMemo(
    () => (hex ? [0.9, 0.75, 0.6, 0.45, 0.3, 0.15].map((amount) => tint(hex, amount)) : []),
    [hex],
  );
  const shades = useMemo(
    () => (hex ? [0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((amount) => shade(hex, amount)) : []),
    [hex],
  );
  const complements = useMemo(() => (hex ? harmony(hex, "complementary") : []), [hex]);

  async function copySwatch(color: string) {
    if (await copyText(color)) setCopied(color);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
        <div className="space-y-1.5">
          <label htmlFor="colour-atlas-value" className="label">
            Colour
          </label>
          <input
            id="colour-atlas-value"
            className="field font-mono"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="#a855f7, rgb(168, 85, 247) or purple"
            aria-label="Colour value"
          />
        </div>
        <div className="space-y-1.5">
          <span className="label">Picker</span>
          <input
            type="color"
            className="h-9 w-full cursor-pointer rounded-xl border border-line bg-bg p-1"
            value={hex || "#a855f7"}
            onChange={(event) => setValue(event.target.value)}
            aria-label="Colour picker"
          />
        </div>
      </div>

      {!hex ? (
        <div className="mt-4">
          <Note>Enter a hex, RGB, HSL or named colour.</Note>
        </div>
      ) : (
        <>
          <div
            className="mt-5 flex min-h-44 flex-col justify-between rounded-2xl border border-line p-5"
            style={{ backgroundColor: hex, color: readableText(hex) }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-2xl font-semibold tracking-tight">{name}</p>
                <p className="mt-1 font-mono text-sm opacity-80">{hex}</p>
              </div>
              <button
                type="button"
                className="rounded-lg border border-current/25 px-2.5 py-1 text-xs font-medium"
                onClick={() => void copySwatch(hex)}
              >
                {copied === hex ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="mt-6 text-xs opacity-75">
              {rgb ? `${rgb[0]}, ${rgb[1]}, ${rgb[2]}` : ""}
            </p>
          </div>

          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-bg/60 p-3">
              <dt className="label">RGB</dt>
              <dd className="mt-1 flex items-center justify-between gap-2 font-mono text-xs text-ink">
                {formatRgb(hex)}
                <CopyButton value={formatRgb(hex)} label="Copy" />
              </dd>
            </div>
            <div className="rounded-xl border border-line bg-bg/60 p-3">
              <dt className="label">HSL</dt>
              <dd className="mt-1 flex items-center justify-between gap-2 font-mono text-xs text-ink">
                {formatHsl(hex)}
                <CopyButton value={formatHsl(hex)} label="Copy" />
              </dd>
            </div>
            <div className="rounded-xl border border-line bg-bg/60 p-3">
              <dt className="label">CMYK</dt>
              <dd className="mt-1 flex items-center justify-between gap-2 font-mono text-xs text-ink">
                {formatCmyk(hex)}
                <CopyButton value={formatCmyk(hex)} label="Copy" />
              </dd>
            </div>
            <div className="rounded-xl border border-line bg-bg/60 p-3">
              <dt className="label">Contrast</dt>
              <dd className="mt-1 space-y-1 font-mono text-xs text-ink">
                <div className="flex justify-between gap-2">
                  <span>on white</span>
                  <span>{contrastRatio(hex, "#ffffff").toFixed(2)}:1</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>on black</span>
                  <span>{contrastRatio(hex, "#000000").toFixed(2)}:1</span>
                </div>
              </dd>
            </div>
          </dl>

          <div className="mt-5 space-y-3">
            <p className="label">Tints</p>
            <div className="grid grid-cols-6 gap-2">
              {tints.map((color) => (
                <button
                  key={color}
                  type="button"
                  className="h-12 rounded-lg border border-line transition-transform hover:scale-105"
                  style={{ backgroundColor: color }}
                  onClick={() => void copySwatch(color)}
                  aria-label={`Copy ${color}`}
                  title={color}
                />
              ))}
            </div>
            <p className="label">Shades</p>
            <div className="grid grid-cols-6 gap-2">
              {shades.map((color) => (
                <button
                  key={color}
                  type="button"
                  className="h-12 rounded-lg border border-line transition-transform hover:scale-105"
                  style={{ backgroundColor: color }}
                  onClick={() => void copySwatch(color)}
                  aria-label={`Copy ${color}`}
                  title={color}
                />
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="label mr-1">Complementary</span>
            {complements.map((entry) => (
              <button
                key={entry.hex}
                type="button"
                className="flex items-center gap-2 rounded-lg border border-line bg-bg/60 px-2 py-1 font-mono text-xs text-ink"
                onClick={() => void copySwatch(entry.hex)}
              >
                <span className="h-4 w-4 rounded" style={{ backgroundColor: entry.hex }} />
                {entry.hex}
              </button>
            ))}
            {copied ? <span className="text-xs text-muted">Copied {copied}</span> : null}
          </div>
        </>
      )}
    </div>
  );
}
