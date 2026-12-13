"use client";

import { useState } from "react";
import { CopyButton, Field, Stats } from "@/components/ui";
import { parseNumber } from "@/lib/calc/core";
import {
  convertUnit,
  formatUnitValue,
  openingPairs,
  unitCategories,
  type Unit,
} from "@/lib/calc/units";

function initialPair(category: string): [string, string] {
  const match = unitCategories.find((item) => item.name === category);
  const configured = openingPairs[category];
  if (configured) return configured;
  return [match?.units[0]?.symbol ?? "", match?.units[1]?.symbol ?? ""];
}

export default function UnitConverter() {
  const [categoryName, setCategoryName] = useState("Length");
  const [pair, setPair] = useState<[string, string]>(() => initialPair("Length"));
  const [amount, setAmount] = useState("1");

  const category = unitCategories.find((item) => item.name === categoryName) ?? unitCategories[0]!;
  const from = category.units.find((item) => item.symbol === pair[0]) ?? category.units[0]!;
  const to = category.units.find((item) => item.symbol === pair[1]) ?? category.units[1]!;
  const value = parseNumber(amount);
  const result = value === undefined ? undefined : convertUnit(value, from, to);
  const resultText = result === undefined ? "" : formatUnitValue(result);
  const single = convertUnit(1, from, to);

  function chooseCategory(name: string) {
    setCategoryName(name);
    setPair(initialPair(name));
  }

  function chooseUnit(side: "from" | "to", symbol: string) {
    setPair((current) => (side === "from" ? [symbol, current[1]] : [current[0], symbol]));
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category">
          <select
            className="field"
            value={categoryName}
            onChange={(event) => chooseCategory(event.target.value)}
            aria-label="Unit category"
          >
            {unitCategories.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Value">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="1"
            aria-label="Value to convert"
          />
        </Field>
      </div>

      <div className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <Field label="From">
          <select
            className="field"
            value={from.symbol}
            onChange={(event) => chooseUnit("from", event.target.value)}
            aria-label="From unit"
          >
            {category.units.map((item) => (
              <option key={item.symbol} value={item.symbol}>
                {item.label} ({item.symbol})
              </option>
            ))}
          </select>
        </Field>
        <button
          type="button"
          className="btn mb-0.5"
          onClick={() => setPair([to.symbol, from.symbol])}
          aria-label="Swap units"
        >
          ⇄
        </button>
        <Field label="To">
          <select
            className="field"
            value={to.symbol}
            onChange={(event) => chooseUnit("to", event.target.value)}
            aria-label="To unit"
          >
            {category.units.map((item) => (
              <option key={item.symbol} value={item.symbol}>
                {item.label} ({item.symbol})
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-5 flex items-end justify-between gap-4 rounded-xl border border-line bg-bg p-4">
        <div className="min-w-0">
          <span className="label">Result</span>
          <p className="mt-1 truncate font-mono text-3xl text-ink">
            {resultText || "—"}
            {resultText ? <span className="ml-1 text-sm text-muted">{to.symbol}</span> : null}
          </p>
          <p className="mt-1 font-mono text-[11px] text-muted">
            1 {from.symbol} = {formatUnitValue(single)} {to.symbol}
          </p>
        </div>
        <CopyButton value={resultText ? `${resultText} ${to.symbol}` : ""} />
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "category", value: category.name },
            { label: "units", value: String(category.units.length) },
            { label: "input", value: value === undefined ? "—" : `${formatUnitValue(value)} ${from.symbol}` },
          ]}
        />
      </div>

    </div>
  );
}
