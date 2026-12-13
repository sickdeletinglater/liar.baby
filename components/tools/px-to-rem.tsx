"use client";

import { useState } from "react";
import { CopyButton, Field, Segmented, Stats } from "@/components/ui";

type Mode = "px" | "rem";

const COMMON_PX = [8, 10, 11, 12, 13, 14, 15, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 80, 96];

function parseValue(text: string): number | undefined {
  const clean = text.trim().replace(/px|rem/gi, "").replace(",", ".");
  if (!clean) return undefined;
  const value = Number(clean);
  return Number.isFinite(value) && value >= 0 ? value : undefined;
}

function formatNumber(value: number): string {
  return Number(value.toFixed(4)).toString();
}

export default function PxToRem() {
  const [baseText, setBaseText] = useState("16");
  const [mode, setMode] = useState<Mode>("px");
  const [value, setValue] = useState("16");

  const base = parseValue(baseText);
  const validBase = base !== undefined && base > 0;
  const parsed = parseValue(value);
  const result =
    parsed === undefined || !validBase
      ? undefined
      : mode === "px"
        ? parsed / base
        : parsed * base;
  const resultText = result === undefined ? "" : formatNumber(result);
  const resultUnit = mode === "px" ? "rem" : "px";
  const inputUnit = mode === "px" ? "px" : "rem";

  return (
    <div className="card p-5 sm:p-6">
      <Segmented
        label="Conversion direction"
        value={mode}
        onChange={setMode}
        options={[
          { value: "px", label: "PX → REM" },
          { value: "rem", label: "REM → PX" },
        ]}
      />

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Root font size" hint="px">
          <input
            type="number"
            className="field"
            min={1}
            step={1}
            value={baseText}
            onChange={(event) => setBaseText(event.target.value)}
            aria-label="Root font size in pixels"
          />
        </Field>
        <Field label={mode === "px" ? "Pixels" : "Rem"} hint={inputUnit}>
          <input
            type="number"
            className="field"
            min={0}
            step="any"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-label={`Value in ${inputUnit}`}
            placeholder="16"
          />
        </Field>
      </div>

      <div className="mt-5 flex items-end justify-between gap-4 rounded-xl border border-line bg-bg p-4">
        <div className="min-w-0">
          <span className="label">Result</span>
          <p className="mt-1 truncate font-mono text-3xl text-ink">
            {resultText || "—"}
            {resultText ? <span className="ml-1 text-sm text-muted">{resultUnit}</span> : null}
          </p>
        </div>
        <CopyButton value={resultText ? `${resultText} ${resultUnit}` : ""} />
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "base", value: validBase ? `${formatNumber(base)} px` : "—" },
            { label: "1 rem", value: validBase ? `${formatNumber(base)} px` : "—" },
            { label: "input", value: parsed === undefined ? "—" : `${formatNumber(parsed)} ${inputUnit}` },
          ]}
        />
      </div>

      <div className="mt-6">
        <span className="label">Quick reference</span>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {COMMON_PX.map((px) => (
            <button
              key={px}
              type="button"
              onClick={() => {
                setMode("px");
                setValue(String(px));
              }}
              className="flex items-baseline justify-between gap-2 rounded-lg border border-line bg-bg px-3 py-2 text-left transition-colors hover:border-accent/40 hover:bg-accent/[0.06]"
            >
              <span className="font-mono text-xs text-ink">{px}px</span>
              <span className="font-mono text-xs text-muted">
                {validBase ? `${formatNumber(px / base)}rem` : "—"}
              </span>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
