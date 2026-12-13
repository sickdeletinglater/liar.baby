"use client";

import { useState } from "react";
import { CopyButton, Field, Slider } from "@/components/ui";

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

const presets = [
  { label: "16:9", width: 1920, height: 1080 },
  { label: "4:3", width: 1600, height: 1200 },
  { label: "1:1", width: 1080, height: 1080 },
  { label: "3:2", width: 1500, height: 1000 },
  { label: "4:5", width: 1080, height: 1350 },
  { label: "9:16", width: 1080, height: 1920 },
  { label: "21:9", width: 2560, height: 1097 },
];

const targets = [640, 800, 1080, 1200, 1920, 2560];

export default function AspectRatio() {
  const [width, setWidth] = useState(1920);
  const [height, setHeight] = useState(1080);
  const [newWidth, setNewWidth] = useState(1280);

  const safeW = width > 0 ? width : 1;
  const safeH = height > 0 ? height : 1;
  const divisor = gcd(safeW, safeH);
  const ratio = `${Math.round(safeW / divisor)}:${Math.round(safeH / divisor)}`;
  const decimal = (safeW / safeH).toFixed(4);
  const percent = ((safeW / safeH) * 100).toFixed(1);
  const newHeight = Math.round((newWidth * safeH) / safeW);

  const previewScale = Math.min(240 / safeW, 160 / safeH);
  const previewW = Math.max(2, Math.round(safeW * previewScale));
  const previewH = Math.max(2, Math.round(safeH * previewScale));

  function swap() {
    setWidth(height);
    setHeight(width);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Width" hint="pixels">
          <input
            type="number"
            className="field font-mono text-sm"
            min={1}
            value={width}
            onChange={(event) => setWidth(Math.max(1, Number(event.target.value) || 1))}
            aria-label="Width in pixels"
          />
        </Field>
        <Field label="Height" hint="pixels">
          <input
            type="number"
            className="field font-mono text-sm"
            min={1}
            value={height}
            onChange={(event) => setHeight(Math.max(1, Number(event.target.value) || 1))}
            aria-label="Height in pixels"
          />
        </Field>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="btn btn-ghost px-2.5 py-1 text-[11px]"
            onClick={() => {
              setWidth(preset.width);
              setHeight(preset.height);
            }}
          >
            {preset.label}
          </button>
        ))}
        <button type="button" className="btn btn-ghost px-2.5 py-1 text-[11px]" onClick={swap}>
          Swap
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { label: "Ratio", value: ratio },
            { label: "Decimal", value: decimal },
            { label: "Width per 100 height", value: percent },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-line bg-bg p-3">
              <span className="label">{item.label}</span>
              <div className="mt-1 flex items-center justify-between gap-2">
                <code className="font-mono text-sm text-ink/90">{item.value}</code>
                <CopyButton value={item.value} />
              </div>
            </div>
          ))}
        </div>

        <div className="mx-auto flex h-[160px] w-[240px] items-center justify-center rounded-xl border border-line bg-bg">
          <div
            className="rounded-md border border-[var(--color-accent)] bg-[var(--color-accent)]/15"
            style={{ width: `${previewW}px`, height: `${previewH}px` }}
            aria-hidden
          />
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="New width" hint={`height ${newHeight}px`}>
          <input
            type="number"
            className="field font-mono text-sm"
            min={1}
            value={newWidth}
            onChange={(event) => setNewWidth(Math.max(1, Number(event.target.value) || 1))}
            aria-label="New width"
          />
        </Field>
        <div className="flex items-end gap-2">
          <code className="flex-1 rounded-xl border border-line bg-bg px-3 py-2 font-mono text-sm text-ink">
            {newWidth} × {newHeight}
          </code>
          <CopyButton value={`${newWidth} × ${newHeight}`} />
        </div>
      </div>

      <div className="mt-5">
        <Slider
          label="Quick width"
          value={newWidth}
          min={64}
          max={3840}
          step={8}
          onChange={setNewWidth}
          display={`${newWidth}px`}
        />
      </div>

      <div className="mt-4 divide-y divide-line rounded-xl border border-line">
        {targets.map((target) => {
          const scaled = Math.round((target * safeH) / safeW);
          return (
            <div key={target} className="flex items-center gap-2 px-3 py-2">
              <span className="w-24 shrink-0 text-[12px] text-muted">width {target}</span>
              <code className="min-w-0 flex-1 font-mono text-[13px] text-ink">
                {target} × {scaled}
              </code>
              <CopyButton value={`${target} × ${scaled}`} className="btn-ghost px-2 py-1 text-[11px]" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
