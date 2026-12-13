"use client";

import { useState } from "react";
import { Field, Stats } from "@/components/ui";
import {
  STUPID_CATEGORIES,
  convertStupid,
  formatStupid,
} from "@/lib/calc/stupid-units";
import { cn } from "@/lib/utils";

export default function StupidUnits() {
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [fromIndex, setFromIndex] = useState(() =>
    Math.floor(STUPID_CATEGORIES[0]!.units.length / 2),
  );
  const [text, setText] = useState("1");

  const category = STUPID_CATEGORIES[categoryIndex] ?? STUPID_CATEGORIES[0]!;
  const safeFrom = Math.min(fromIndex, category.units.length - 1);
  const from = category.units[safeFrom] ?? category.units[0]!;
  const amount = Number.parseFloat(text.replace(",", "."));
  const parsed = Number.isFinite(amount) ? amount : undefined;
  const lo = Math.log10(category.units[0]!.factor);
  const hi = Math.log10(category.units[category.units.length - 1]!.factor);
  const span = hi - lo || 1;

  function chooseCategory(index: number) {
    const next = STUPID_CATEGORIES[index];
    if (!next || index === categoryIndex) return;
    setCategoryIndex(index);
    setFromIndex(Math.floor(next.units.length / 2));
  }

  function chooseUnit(index: number) {
    const unit = category.units[index];
    if (!unit || index === safeFrom) return;
    if (parsed !== undefined) {
      setText(
        formatStupid(convertStupid(parsed, from, unit)).replaceAll(",", ""),
      );
    }
    setFromIndex(index);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Value">
          <input
            className="field text-lg"
            inputMode="decimal"
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-label="Value"
          />
        </Field>
        <Field label="Category">
          <select
            className="field"
            value={categoryIndex}
            onChange={(event) => chooseCategory(Number(event.target.value))}
            aria-label="Category"
          >
            {STUPID_CATEGORIES.map((item, index) => (
              <option key={item.key} value={index}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Convert from" className="mt-4">
        <select
          className="field"
          value={safeFrom}
          onChange={(event) => chooseUnit(Number(event.target.value))}
          aria-label="Convert from"
        >
          {category.units.map((unit, index) => (
            <option key={unit.key} value={index}>
              {unit.name}
            </option>
          ))}
        </select>
      </Field>

      <div className="mt-5 max-h-[420px] overflow-y-auto rounded-xl border border-line">
        {category.units.map((unit, index) => {
          const value =
            parsed === undefined
              ? "—"
              : formatStupid(convertStupid(parsed, from, unit));
          const share = Math.max(0, Math.min(1, (Math.log10(unit.factor) - lo) / span));
          return (
            <button
              key={unit.key}
              type="button"
              onClick={() => chooseUnit(index)}
              className={cn(
                "relative flex w-full items-center justify-between gap-3 border-b border-line/70 px-3 py-2 text-left text-sm last:border-0 hover:bg-accent/[0.06]",
                index === safeFrom && "bg-accent/10",
              )}
            >
              <span
                className="absolute bottom-0 left-0 h-px bg-accent/50"
                style={{ width: `${share * 100}%` }}
              />
              <span className="min-w-0 truncate text-ink/90">{unit.name}</span>
              <span className="shrink-0 font-mono text-xs text-ink">{value}</span>
            </button>
          );
        })}
      </div>

      <Stats
        items={[
          { label: "category", value: category.name },
          { label: "units", value: String(category.units.length) },
        ]}
      />

    </div>
  );
}
