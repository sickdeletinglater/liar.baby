"use client";

import { useState } from "react";
import { CopyButton, Field, Segmented, Slider, Stats } from "@/components/ui";
import {
  activeMultiplier,
  clamp,
  customIndex,
  formatNumber,
  presetFor,
  presets,
  ratioRange,
  resultLines,
  sizeRange,
} from "@/lib/typography/line-height";

export default function LineHeightCalc() {
  const [size, setSize] = useState(16);
  const [preset, setPreset] = useState(1);
  const [custom, setCustom] = useState(1.5);
  const ratio = activeMultiplier(preset, custom);
  const results = resultLines(size, ratio);
  const previewSize = Math.min(size, 48);
  const previewLine = previewSize * ratio;

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Font size" hint={`${sizeRange.min}–${sizeRange.max}px`}>
          <input
            type="number"
            className="field"
            min={sizeRange.min}
            max={sizeRange.max}
            value={size}
            onChange={(event) => {
              const next = Number(event.target.value);
              setSize(Number.isFinite(next) ? clamp(next, sizeRange.min, sizeRange.max) : sizeRange.min);
            }}
            aria-label="Font size in pixels"
          />
        </Field>
        <Field label="Line-height ratio" hint={formatNumber(ratio)}>
          <input
            type="number"
            className="field"
            min={ratioRange.min}
            max={ratioRange.max}
            step={0.05}
            value={formatNumber(ratio)}
            onChange={(event) => {
              const next = Number(event.target.value);
              if (!Number.isFinite(next)) return;
              const value = clamp(next, ratioRange.min, ratioRange.max);
              setCustom(value);
              setPreset(presetFor(value));
            }}
            aria-label="Line-height ratio"
          />
        </Field>
      </div>

      <div className="mt-4">
        <Segmented
          label="Line-height preset"
          value={String(preset)}
          onChange={(value) => {
            const index = Number(value);
            setPreset(index);
            if (index !== customIndex) setCustom(presets[index]!.multiplier);
          }}
          options={presets.map((item, index) => ({
            value: String(index),
            label: item.name,
          }))}
        />
      </div>

      <div className="mt-5">
        <Slider
          label="Custom ratio"
          value={custom}
          min={ratioRange.min}
          max={ratioRange.max}
          step={0.05}
          onChange={(value) => {
            setCustom(value);
            setPreset(presetFor(value));
          }}
          display={formatNumber(custom)}
        />
      </div>

      <div className="mt-5 rounded-xl border border-line bg-bg p-5" style={{ fontSize: `${previewSize}px`, lineHeight: `${previewLine}px` }}>
        <p>
          The quick brown fox jumps over the lazy dog. Good line height keeps a paragraph
          calm and makes long text easier to scan.
        </p>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {results.map((item) => (
          <div key={item.label} className="rounded-xl border border-line bg-bg p-3">
            <span className="label">{item.label}</span>
            <div className="mt-1 flex items-center justify-between gap-2">
              <code className="min-w-0 overflow-auto whitespace-nowrap font-mono text-sm text-ink/90">
                {item.value}
              </code>
              <CopyButton value={item.value} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "font", value: `${formatNumber(size)}px` },
            { label: "ratio", value: formatNumber(ratio) },
            { label: "line", value: `${formatNumber(size * ratio)}px` },
          ]}
        />
      </div>
    </div>
  );
}
