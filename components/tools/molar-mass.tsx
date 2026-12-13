"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";
import { ELEMENT_COUNT, molarMass } from "@/lib/text/molar-mass";

const SAMPLES = ["C6H12O6", "Ca(OH)2", "CuSO4·5H2O", "Fe2(SO4)3", "NaCl"];

export default function MolarMass() {
  const [formula, setFormula] = useState("C6H12O6");
  const result = useMemo(() => molarMass(formula), [formula]);

  const summary =
    "error" in result
      ? ""
      : `${result.formula}: ${result.mass} g/mol\n${result.parts
          .map((part) => `${part.symbol} ${part.count} — ${part.mass} g/mol (${part.percent.toFixed(2)}%)`)
          .join("\n")}`;

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Field label="Formula" hint={`${ELEMENT_COUNT} elements`}>
          <input
            className="field font-mono text-base"
            value={formula}
            onChange={(event) => setFormula(event.target.value)}
            placeholder="C6H12O6"
            aria-label="Chemical formula"
          />
        </Field>
        <CopyButton value={summary} label="Copy result" className="min-h-10 px-3 text-xs" />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {SAMPLES.map((sample) => (
          <button
            key={sample}
            type="button"
            className="rounded-full border border-line bg-[var(--color-panel)] px-2.5 py-1 font-mono text-[11px] text-muted transition-colors hover:text-ink"
            onClick={() => setFormula(sample)}
          >
            {sample}
          </button>
        ))}
      </div>

      {"error" in result ? (
        <div className="mt-4">
          <Note>{result.error}</Note>
        </div>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-3 rounded-xl border border-line bg-bg p-4">
            <div>
              <span className="label">Molar mass</span>
              <p className="mt-1 font-mono text-2xl text-ink">
                {result.mass} <span className="text-sm text-muted">g/mol</span>
              </p>
            </div>
            <p className="font-mono text-xs text-muted">{result.formula}</p>
          </div>

          <div className="mt-5 divide-y divide-line border-y border-line">
            {result.parts.map((part) => (
              <div key={part.symbol} className="py-2.5">
                <div className="flex items-baseline gap-3">
                  <span className="w-14 shrink-0 font-mono text-sm text-ink">{part.symbol}</span>
                  <span className="w-12 shrink-0 font-mono text-[11px] tabular-nums text-muted">×{part.count}</span>
                  <span className="flex-1 font-mono text-[11px] tabular-nums text-ink/80">
                    {part.mass} g/mol
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-muted">
                    {part.percent.toFixed(2)}%
                  </span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[var(--color-panel)]">
                  <div
                    className="h-full rounded-full bg-[var(--color-accent)]"
                    style={{ width: `${Math.max(1, part.percent)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <Stats
              items={[
                { label: "elements", value: String(result.parts.length) },
                { label: "atoms", value: String(result.parts.reduce((sum, part) => sum + part.count, 0)) },
                { label: "heaviest", value: result.parts[0]?.symbol ?? "—" },
              ]}
            />
          </div>
        </>
      )}

      <p className="mt-4 text-[12px] leading-relaxed text-muted">
        Use element symbols as written, groups in any bracket, and a dot for hydrates: CuSO4·5H2O.
      </p>
    </div>
  );
}
