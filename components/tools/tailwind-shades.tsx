"use client";

import { useMemo, useState } from "react";
import { CopyButton, Note } from "@/components/ui";
import {
  closestName,
  parseColour,
  readableText,
  rgbToHex,
  tailwindRamp,
} from "@/lib/colour/core";
import { copyText } from "@/lib/utils";

export default function TailwindShades() {
  const [value, setValue] = useState("#a855f7");
  const [copied, setCopied] = useState("");

  const rgb = parseColour(value);
  const hex = useMemo(() => (rgb ? rgbToHex(...rgb) : ""), [rgb]);
  const shades = useMemo(() => (hex ? tailwindRamp(hex) : []), [hex]);
  const css = useMemo(
    () => `:root {\n${shades.map((shade) => `  --brand-${shade.level}: ${shade.hex};`).join("\n")}\n}`,
    [shades],
  );
  const config = useMemo(
    () => `brand: {\n${shades.map((shade) => `  ${shade.level}: "${shade.hex}",`).join("\n")}\n}`,
    [shades],
  );

  async function copyColor(color: string) {
    if (await copyText(color)) setCopied(color);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
        <div className="space-y-1.5">
          <span className="label">Picker</span>
          <input
            type="color"
            className="h-10 w-full cursor-pointer rounded-xl border border-line bg-bg p-1"
            value={hex || "#a855f7"}
            onChange={(event) => setValue(event.target.value)}
            aria-label="Base colour"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="tailwind-base" className="label">
            Base colour
          </label>
          <input
            id="tailwind-base"
            className="field font-mono"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-label="Base colour value"
          />
        </div>
      </div>

      {!hex ? (
        <div className="mt-4">
          <Note>Enter a hex, RGB or HSL colour.</Note>
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">{closestName(hex)}</p>
              <p className="mt-1 font-mono text-xs text-muted">{hex}</p>
            </div>
            <CopyButton value={css} label="Copy CSS" />
          </div>

          <div className="mt-5 overflow-hidden rounded-xl border border-line">
            <div className="grid grid-cols-11">
              {shades.map((shade) => (
                <button
                  key={shade.level}
                  type="button"
                  className="flex h-24 flex-col justify-between p-2 text-left transition-transform hover:scale-y-105"
                  style={{ backgroundColor: shade.hex, color: readableText(shade.hex) }}
                  onClick={() => void copyColor(shade.hex)}
                  aria-label={`Copy ${shade.level} ${shade.hex}`}
                >
                  <span className="text-[10px] font-medium">{shade.level}</span>
                  <span className="font-mono text-[9px]">{shade.hex}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted">
            <span>{copied ? `Copied ${copied}` : "Click a shade to copy its hex."}</span>
            <span className="font-mono">{shades.length} steps</span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="label">CSS variables</span>
                <CopyButton value={css} label="Copy" />
              </div>
              <pre className="mt-2 max-h-64 overflow-auto rounded-xl border border-line bg-bg/60 p-3 font-mono text-[10px] text-ink">
                {css}
              </pre>
            </div>
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="label">Tailwind config</span>
                <CopyButton value={config} label="Copy" />
              </div>
              <pre className="mt-2 max-h-64 overflow-auto rounded-xl border border-line bg-bg/60 p-3 font-mono text-[10px] text-ink">
                {config}
              </pre>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
