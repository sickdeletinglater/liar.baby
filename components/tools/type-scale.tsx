"use client";

import { useState } from "react";
import { CopyButton, Field, Slider, Stats } from "@/components/ui";
import { RATIOS, scaleCss, scaleList, typeScale } from "@/lib/typography/scale";

export default function TypeScale() {
  const [base, setBase] = useState(16);
  const [ratioId, setRatioId] = useState("1.2");
  const [min, setMin] = useState(-2);
  const [max, setMax] = useState(6);

  const ratio = RATIOS.find((item) => item.id === ratioId) ?? RATIOS[2];
  const steps = typeScale(base, ratio.value, min, max);
  const css = scaleCss(steps);
  const list = scaleList(steps);

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Base size" hint="px">
          <input
            type="number"
            min={8}
            max={64}
            step={1}
            className="field"
            value={base}
            onChange={(event) => setBase(Number(event.target.value) || 0)}
            aria-label="Base font size in pixels"
          />
        </Field>
        <Field label="Ratio">
          <select
            className="field"
            value={ratioId}
            onChange={(event) => setRatioId(event.target.value)}
            aria-label="Scale ratio"
          >
            {RATIOS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label} ({item.value})
              </option>
            ))}
          </select>
        </Field>
        <div className="flex flex-col justify-end">
          <Stats items={[{ label: "steps", value: String(steps.length) }]} />
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Slider label="Smallest step" value={min} min={-4} max={0} onChange={(next) => setMin(Math.min(next, max))} />
        <Slider label="Largest step" value={max} min={1} max={10} onChange={(next) => setMax(Math.max(next, min))} />
      </div>

      <div className="mt-5 divide-y divide-line border-y border-line">
        {steps.map((step) => (
          <div key={step.step} className="flex items-baseline gap-4 py-2.5">
            <span className="w-12 shrink-0 font-mono text-[10px] text-muted">
              {step.step > 0 ? `+${step.step}` : step.step}
            </span>
            <span className="w-24 shrink-0 font-mono text-[11px] tabular-nums text-ink/90">
              {step.px}px
            </span>
            <span className="w-20 shrink-0 font-mono text-[11px] text-muted">{step.rem}rem</span>
            <p
              className="min-w-0 flex-1 truncate text-ink"
              style={{ fontSize: `${Math.min(step.px, 64)}px`, lineHeight: 1.15 }}
            >
              The quick brown fox
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="label">CSS variables</span>
            <CopyButton value={css} className="px-2 py-1 text-[11px]" />
          </div>
          <pre className="mt-1.5 max-h-56 overflow-auto whitespace-pre rounded-xl border border-line bg-bg p-3 font-mono text-[11px] leading-relaxed text-ink/90">
            {css}
          </pre>
        </div>
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="label">Size list</span>
            <CopyButton value={list} className="px-2 py-1 text-[11px]" />
          </div>
          <pre className="mt-1.5 max-h-56 overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-bg p-3 font-mono text-[11px] leading-relaxed text-ink/90">
            {list}
          </pre>
        </div>
      </div>
    </div>
  );
}
