"use client";

import { useState } from "react";
import { CopyButton, Field } from "@/components/ui";

function num(value: string): number | null {
  const parsed = Number(value.replace(/,/g, "").trim());
  return value.trim() === "" || !Number.isFinite(parsed) ? null : parsed;
}

function format(value: number): string {
  if (!Number.isFinite(value)) return "";
  const rounded = Math.round(value * 1e8) / 1e8;
  return String(rounded);
}

function Row({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2">
      <div className="min-w-0 flex-1">
        <p className="text-[12px] text-muted">{label}</p>
        <code className="font-mono text-sm text-ink">{value || "—"}</code>
        {note ? <p className="text-[11.5px] text-muted">{note}</p> : null}
      </div>
      <CopyButton value={value} className="btn-ghost px-2 py-1 text-[11px]" />
    </div>
  );
}

export default function PercentageCalc() {
  const [percent, setPercent] = useState("15");
  const [base, setBase] = useState("200");
  const [part, setPart] = useState("30");
  const [whole, setWhole] = useState("240");
  const [from, setFrom] = useState("80");
  const [to, setTo] = useState("100");

  const p = num(percent);
  const b = num(base);
  const a = num(part);
  const w = num(whole);
  const f = num(from);
  const t = num(to);

  const ofResult = p !== null && b !== null ? format((p / 100) * b) : "";
  const shareResult = a !== null && w !== null && w !== 0 ? format((a / w) * 100) : "";
  const changeResult =
    f !== null && t !== null && f !== 0 ? format(((t - f) / Math.abs(f)) * 100) : "";
  const addResult = p !== null && b !== null ? format(b * (1 + p / 100)) : "";
  const removeResult = p !== null && b !== null ? format(b * (1 - p / 100)) : "";

  const changeNote =
    f !== null && t !== null && f !== 0
      ? Number(changeResult) > 0
        ? "increase"
        : Number(changeResult) < 0
          ? "decrease"
          : "no change"
      : undefined;

  return (
    <div className="card p-5 sm:p-6">
      <div className="space-y-5">
        <section>
          <p className="text-[13px] font-semibold text-ink">A percent of a number</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr]">
            <Field label="Percent">
              <input
                type="text"
                inputMode="decimal"
                className="field font-mono text-sm"
                value={percent}
                onChange={(event) => setPercent(event.target.value)}
                aria-label="Percent"
              />
            </Field>
            <Field label="Number">
              <input
                type="text"
                inputMode="decimal"
                className="field font-mono text-sm"
                value={base}
                onChange={(event) => setBase(event.target.value)}
                aria-label="Number"
              />
            </Field>
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Row label={`${percent || "?"}% of ${base || "?"}`} value={ofResult} />
            <Row label={`${base || "?"} plus ${percent || "?"}%`} value={addResult} />
            <Row label={`${base || "?"} minus ${percent || "?"}%`} value={removeResult} />
          </div>
        </section>

        <section>
          <p className="text-[13px] font-semibold text-ink">One number as a percent of another</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Field label="Part">
              <input
                type="text"
                inputMode="decimal"
                className="field font-mono text-sm"
                value={part}
                onChange={(event) => setPart(event.target.value)}
                aria-label="Part"
              />
            </Field>
            <Field label="Whole">
              <input
                type="text"
                inputMode="decimal"
                className="field font-mono text-sm"
                value={whole}
                onChange={(event) => setWhole(event.target.value)}
                aria-label="Whole"
              />
            </Field>
          </div>
          <div className="mt-2">
            <Row
              label={`${part || "?"} is what percent of ${whole || "?"}`}
              value={shareResult ? `${shareResult}%` : ""}
            />
          </div>
        </section>

        <section>
          <p className="text-[13px] font-semibold text-ink">Change from one value to another</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Field label="From">
              <input
                type="text"
                inputMode="decimal"
                className="field font-mono text-sm"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
                aria-label="Start value"
              />
            </Field>
            <Field label="To">
              <input
                type="text"
                inputMode="decimal"
                className="field font-mono text-sm"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                aria-label="End value"
              />
            </Field>
          </div>
          <div className="mt-2">
            <Row
              label={`Change from ${from || "?"} to ${to || "?"}`}
              value={changeResult ? `${changeResult}%` : ""}
              note={changeNote}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
