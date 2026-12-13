"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";
import { inspectFloat, type FloatView } from "@/lib/dev/float-bits";

const PRESETS: { label: string; value: string }[] = [
  { label: "0.1", value: "0.1" },
  { label: "1/3", value: String(1 / 3) },
  { label: "1e-7", value: "1e-7" },
  { label: "Max 32-bit", value: String(3.4028234663852886e38) },
  { label: "Infinity", value: "Infinity" },
  { label: "NaN", value: "NaN" },
];

function BitRow({ view }: { view: FloatView }) {
  return (
    <div className="rounded-xl border border-line bg-bg p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12px] font-semibold text-ink">{view.width}-bit</p>
        <CopyButton value={view.hex} label="Copy hex" className="btn-ghost px-2 py-1 text-[11px]" />
      </div>

      <dl className="mt-2 space-y-1.5 text-xs">
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 text-muted">hex</dt>
          <dd className="min-w-0 break-all font-mono text-ink/90">{view.hex}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 text-muted">sign</dt>
          <dd className="font-mono text-ink/90">
            {view.sign} <span className="text-muted">{view.sign === "1" ? "negative" : "positive"}</span>
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 text-muted">exponent</dt>
          <dd className="min-w-0 break-all font-mono text-[11px] text-ink/90">{view.exponent}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 text-muted">mantissa</dt>
          <dd className="min-w-0 break-all font-mono text-[11px] text-ink/90">{view.mantissa}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 text-muted">stored</dt>
          <dd className="font-mono text-ink/90">{view.value}</dd>
        </div>
      </dl>

      <p className="mt-2 font-mono text-[10.5px] leading-relaxed text-muted">
        bias {view.bias} · exponent {parseInt(view.exponent, 2)} · mantissa in decimal{" "}
        {parseInt(view.mantissa, 2).toString()}
      </p>
    </div>
  );
}

export default function FloatBits() {
  const [input, setInput] = useState("0.1");

  const parsed = useMemo(() => {
    const text = input.trim();
    if (!text) return { value: 0, error: "" };
    if (/^[+-]?nan$/i.test(text)) return { value: NaN, error: "" };
    if (/^[+-]?inf(inity)?$/i.test(text)) return { value: text.startsWith("-") ? -Infinity : Infinity, error: "" };
    const value = Number(text);
    return Number.isNaN(value)
      ? { value: 0, error: "This is not a number. Try a decimal value." }
      : { value, error: "" };
  }, [input]);

  const views = useMemo(() => inspectFloat(parsed.value), [parsed.value]);

  return (
    <div className="card p-5 sm:p-6">
      <Field label="Decimal value">
        <input
          className="field font-mono text-base"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="0.1"
          spellCheck={false}
          autoComplete="off"
        />
      </Field>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="btn px-2.5 py-1 text-xs"
            onClick={() => setInput(preset.value)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {parsed.error ? (
        <div className="mt-3">
          <Note>{parsed.error}</Note>
        </div>
      ) : null}

      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        {views.map((view) => (
          <BitRow key={view.width} view={view} />
        ))}
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "input", value: parsed.error ? "—" : input.trim() },
            { label: "float32", value: views[0].value },
            { label: "float64", value: views[1].value },
          ]}
        />
      </div>

      <div className="mt-3">
        <Note>
          A 32-bit float keeps about 7 decimal digits, a 64-bit float about 16. Values that are not
          finite have every exponent bit set.
        </Note>
      </div>
    </div>
  );
}
