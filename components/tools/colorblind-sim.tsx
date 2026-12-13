"use client";

import { useMemo, useState } from "react";
import { Note } from "@/components/ui";
import { visionTypes } from "@/lib/colour/data";
import {
  closestName,
  parseColour,
  readableText,
  rgbToHex,
  simulate,
} from "@/lib/colour/core";
import { copyText } from "@/lib/utils";

export default function ColorblindSim() {
  const [value, setValue] = useState("#a855f7");
  const [copied, setCopied] = useState("");

  const rgb = parseColour(value);
  const hex = useMemo(() => (rgb ? rgbToHex(...rgb) : ""), [rgb]);
  const name = useMemo(() => (hex ? closestName(hex) : ""), [hex]);

  async function copySwatch(color: string) {
    if (await copyText(color)) setCopied(color);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
        <div className="space-y-1.5">
          <label htmlFor="vision-value" className="label">
            Colour
          </label>
          <input
            id="vision-value"
            className="field font-mono"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="#a855f7"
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
          <Note>Enter a hex, RGB or HSL colour.</Note>
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">{name}</p>
              <p className="mt-1 font-mono text-xs text-muted">{hex}</p>
            </div>
            <button
              type="button"
              className="btn"
              onClick={() => void copySwatch(hex)}
            >
              {copied === hex ? "Copied" : "Copy"}
            </button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visionTypes.map((vision) => {
              const color = simulate(hex, vision.type);
              return (
                <button
                  key={vision.type}
                  type="button"
                  className="overflow-hidden rounded-xl border border-line text-left transition-transform hover:scale-[1.02]"
                  onClick={() => void copySwatch(color)}
                  aria-label={`Copy ${vision.name} colour ${color}`}
                >
                  <div
                    className="flex min-h-24 items-end justify-between gap-2 p-3"
                    style={{ backgroundColor: color, color: readableText(color) }}
                  >
                    <span className="text-xs font-medium">{vision.name}</span>
                    <span className="font-mono text-[10px] opacity-80">{color}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-bg/60 px-3 py-2">
                    <span className="text-[11px] text-muted">{vision.short}</span>
                    <span className="font-mono text-[10px] text-muted">
                      {copied === color ? "Copied" : "Copy"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

        </>
      )}
    </div>
  );
}
