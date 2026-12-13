"use client";

import { useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";
import {
  CSS_PPI,
  UNITS,
  UNIT_ORDER,
  formatValue,
  parseNumber,
  type Unit,
} from "@/lib/typography/units";
import { cn } from "@/lib/utils";

const REFERENCES = [
  { label: "1 inch", value: "72 pt · 25.4 mm · 6 pc" },
  { label: "1 pica", value: "12 pt · 1/6 inch" },
  { label: "1 point", value: "1/72 inch" },
  { label: "1 agate", value: "1/14 inch · 5.14 pt" },
  { label: "1 cicero", value: "12 Didot points · 4.512 mm" },
];

export default function TypoCalc() {
  const [value, setValue] = useState("16");
  const [unit, setUnit] = useState<Unit>("px");
  const [base, setBase] = useState("16");
  const [ppi, setPpi] = useState("96");

  const baseValue = parseNumber(base) ?? 0;
  const ppiValue = parseNumber(ppi) ?? 0;
  const parsed = parseNumber(value);
  const valid = parsed !== undefined && baseValue > 0 && ppiValue > 0;

  const pxValue =
    parsed !== undefined && baseValue > 0 && ppiValue > 0
      ? UNITS[unit].toPx(parsed, baseValue, ppiValue)
      : 0;
  const rows = UNIT_ORDER.map((rowUnit) => ({
    unit: rowUnit,
    info: UNITS[rowUnit],
    value: valid ? formatValue(UNITS[rowUnit].fromPx(pxValue, baseValue, ppiValue)) : "—",
  }));
  const all = rows.map((row) => `${row.value} ${row.unit}`).join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
        <Field label="Value" hint={unit}>
          <input
            type="number"
            min={0}
            step="any"
            className="field"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-label={`Value in ${unit}`}
          />
        </Field>
        <Field label="Unit">
          <select
            className="field"
            value={unit}
            onChange={(event) => setUnit(event.target.value as Unit)}
            aria-label="Input unit"
          >
            {UNIT_ORDER.map((item) => (
              <option key={item} value={item}>
                {item} — {UNITS[item].name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Base font size" hint="px">
          <input
            type="number"
            min={1}
            step="any"
            className="field"
            value={base}
            onChange={(event) => setBase(event.target.value)}
            aria-label="Base font size in pixels"
          />
        </Field>
        <Field label="Resolution" hint="ppi">
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              step="any"
              className="field"
              value={ppi}
              onChange={(event) => setPpi(event.target.value)}
              aria-label="Pixels per inch"
            />
            <button type="button" className="btn shrink-0 px-2 text-[11px]" onClick={() => setPpi(String(CSS_PPI))}>
              CSS
            </button>
          </div>
        </Field>
      </div>

      {!valid ? (
        <div className="mt-4">
          <Note>Use a positive value, base size and resolution.</Note>
        </div>
      ) : null}

      <div className="mt-5 flex items-end justify-between gap-3 rounded-xl border border-line bg-bg p-4">
        <div>
          <span className="label">Pixel value</span>
          <p className="mt-1 font-mono text-2xl text-ink">
            {valid ? formatValue(pxValue) : "—"} <span className="text-sm text-muted">px</span>
          </p>
        </div>
        <CopyButton value={valid ? `${formatValue(pxValue)} px` : ""} />
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-line">
        {rows.map((row) => (
          <button
            key={row.unit}
            type="button"
            onClick={() => {
              if (row.value === "—") return;
              setValue(row.value);
              setUnit(row.unit);
            }}
            aria-label={`Use ${row.info.name}`}
            className={cn(
              "flex w-full items-baseline justify-between gap-3 border-b border-line px-3 py-2 text-left transition-colors last:border-b-0",
              row.unit === unit ? "bg-accent/[0.1]" : "bg-bg hover:bg-accent/[0.05]",
            )}
          >
            <span>
              <span className="font-mono text-xs text-ink">{row.unit}</span>
              <span className="ml-2 text-[11px] text-muted">{row.info.name}</span>
            </span>
            <span className="font-mono text-xs text-ink/90">{row.value}</span>
          </button>
        ))}
      </div>

      <div className="mt-3 flex justify-end">
        <CopyButton value={all} label="Copy all values" />
      </div>

      <div className="mt-5">
        <Stats
          items={[
            { label: "base", value: baseValue ? `${formatValue(baseValue)} px` : "—" },
            { label: "ppi", value: ppiValue ? formatValue(ppiValue) : "—" },
            { label: "unit", value: UNITS[unit].name },
          ]}
        />
      </div>

      <div className="mt-5 rounded-xl border border-line bg-bg/60 p-3">
        <span className="label">Reference</span>
        <dl className="mt-2 grid gap-2 sm:grid-cols-2">
          {REFERENCES.map((item) => (
            <div key={item.label} className="flex items-baseline justify-between gap-3 text-xs">
              <dt className="text-muted">{item.label}</dt>
              <dd className="text-right font-mono text-ink/80">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>

    </div>
  );
}
