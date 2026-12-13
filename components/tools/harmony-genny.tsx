"use client";

import { useMemo, useState } from "react";
import { CopyButton, Note } from "@/components/ui";
import { harmonyModes, type HarmonyMode } from "@/lib/colour/data";
import {
  closestName,
  harmony,
  parseColour,
  readableText,
  rgbToHex,
} from "@/lib/colour/core";
import { copyText } from "@/lib/utils";

export default function HarmonyGenny() {
  const [value, setValue] = useState("#a855f7");
  const [mode, setMode] = useState<HarmonyMode>("analogous");
  const [copied, setCopied] = useState("");

  const rgb = parseColour(value);
  const hex = useMemo(() => (rgb ? rgbToHex(...rgb) : ""), [rgb]);
  const colors = useMemo(() => (hex ? harmony(hex, mode) : []), [hex, mode]);
  async function copyColour(color: string) {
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
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="harmony-value" className="label">
              Base colour
            </label>
            <input
              id="harmony-value"
              className="field font-mono"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              aria-label="Base colour value"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="harmony-mode" className="label">
              Harmony
            </label>
            <select
              id="harmony-mode"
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
      </div>

      {!hex ? (
        <div className="mt-4">
          <Note>Enter a hex, RGB or HSL colour.</Note>
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">{closestName(hex)}</p>
              <p className="mt-1 font-mono text-xs text-muted">{hex}</p>
            </div>
            <CopyButton value={colors.map((entry) => entry.hex).join(", ")} label="Copy all" />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {colors.map((entry) => (
              <button
                key={`${entry.label}-${entry.hex}`}
                type="button"
                className="overflow-hidden rounded-xl border border-line text-left transition-transform hover:scale-[1.02]"
                onClick={() => void copyColour(entry.hex)}
                aria-label={`Copy ${entry.hex}`}
              >
                <div
                  className="flex min-h-24 flex-col justify-between p-3"
                  style={{ backgroundColor: entry.hex, color: readableText(entry.hex) }}
                >
                  <span className="text-[11px] font-medium">{entry.label}</span>
                  <span className="font-mono text-xs">{entry.hex}</span>
                </div>
                <div className="bg-bg/60 px-3 py-2 text-[10px] text-muted">
                  {copied === entry.hex ? "Copied" : "Copy"}
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
