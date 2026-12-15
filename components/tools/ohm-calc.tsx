"use client";

import { useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";

type Quantity = "voltage" | "current" | "resistance" | "power";

const QUANTITIES: { value: Quantity; label: string }[] = [
  { value: "voltage", label: "Voltage · V" },
  { value: "current", label: "Current · A" },
  { value: "resistance", label: "Resistance · Ω" },
  { value: "power", label: "Power · W" },
];

const UNITS: Record<Quantity, string> = {
  voltage: "V",
  current: "A",
  resistance: "Ω",
  power: "W",
};

const FORMULAS: { label: string; text: string }[] = [
  { label: "Ohm's law", text: "V = I × R" },
  { label: "Current", text: "I = V ÷ R" },
  { label: "Resistance", text: "R = V ÷ I" },
  { label: "Power", text: "P = V × I" },
  { label: "Power from I and R", text: "P = I² × R" },
  { label: "Power from V and R", text: "P = V² ÷ R" },
];

function num(value: string): number | null {
  const parsed = Number(value.replace(/,/g, "").trim());
  return value.trim() === "" || !Number.isFinite(parsed) ? null : parsed;
}

type Results = { voltage: number; current: number; resistance: number; power: number };

function solve(first: Quantity, firstValue: number, second: Quantity, secondValue: number): Results | string {
  if (first === second) return "Pick two different quantities.";
  const value = (quantity: Quantity) => (quantity === first ? firstValue : secondValue);
  if (firstValue <= 0 || secondValue <= 0) return "Both values must be more than zero.";

  const has = (quantity: Quantity) => quantity === first || quantity === second;

  let voltage: number;
  let current: number;
  let resistance: number;
  let power: number;

  if (has("voltage") && has("current")) {
    voltage = value("voltage");
    current = value("current");
    resistance = voltage / current;
    power = voltage * current;
  } else if (has("voltage") && has("resistance")) {
    voltage = value("voltage");
    resistance = value("resistance");
    current = voltage / resistance;
    power = (voltage * voltage) / resistance;
  } else if (has("voltage") && has("power")) {
    voltage = value("voltage");
    power = value("power");
    current = power / voltage;
    resistance = (voltage * voltage) / power;
  } else if (has("current") && has("resistance")) {
    current = value("current");
    resistance = value("resistance");
    voltage = current * resistance;
    power = current * current * resistance;
  } else if (has("current") && has("power")) {
    current = value("current");
    power = value("power");
    voltage = power / current;
    resistance = power / (current * current);
  } else {
    resistance = value("resistance");
    power = value("power");
    voltage = Math.sqrt(power * resistance);
    current = Math.sqrt(power / resistance);
  }

  if (![voltage, current, resistance, power].every((item) => Number.isFinite(item) && item > 0)) {
    return "Those values do not give a result. Check the numbers and the units.";
  }

  return { voltage, current, resistance, power };
}

function format(value: number): string {
  if (value >= 1e6) return value.toExponential(4);
  if (value >= 100) return value.toFixed(2);
  if (value >= 1) return value.toFixed(3);
  return value.toPrecision(4);
}

export default function OhmCalc() {
  const [first, setFirst] = useState<Quantity>("voltage");
  const [second, setSecond] = useState<Quantity>("current");
  const [firstValue, setFirstValue] = useState("12");
  const [secondValue, setSecondValue] = useState("0.5");

  const a = num(firstValue);
  const b = num(secondValue);
  const result = a !== null && b !== null ? solve(first, a, second, b) : null;
  const results = result && typeof result !== "string" ? result : null;
  const error = typeof result === "string" ? result : "";

  const summary = results
    ? [
        `Voltage: ${format(results.voltage)} V`,
        `Current: ${format(results.current)} A`,
        `Resistance: ${format(results.resistance)} Ω`,
        `Power: ${format(results.power)} W`,
      ].join("\n")
    : "";

  return (
    <div className="card p-5 sm:p-6">
      <p className="text-[13px] font-semibold text-ink">Type any two values</p>
      <div className="mt-2 grid gap-4 sm:grid-cols-2">
        {[
          {
            key: "first" as const,
            value: first,
            setValue: setFirst,
            number: firstValue,
            setNumber: setFirstValue,
            label: "First value",
          },
          {
            key: "second" as const,
            value: second,
            setValue: setSecond,
            number: secondValue,
            setNumber: setSecondValue,
            label: "Second value",
          },
        ].map((slot) => (
          <div key={slot.key} className="grid grid-cols-[1fr_auto] gap-2">
            <Field label={slot.label}>
              <select
                className="field py-1.5 text-[13px]"
                value={slot.value}
                onChange={(event) => slot.setValue(event.target.value as Quantity)}
                aria-label={`${slot.label} quantity`}
              >
                {QUANTITIES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={UNITS[slot.value]}>
              <input
                type="text"
                inputMode="decimal"
                className="field w-28 font-mono text-sm"
                value={slot.number}
                onChange={(event) => slot.setNumber(event.target.value)}
                aria-label={`${slot.label} in ${UNITS[slot.value]}`}
              />
            </Field>
          </div>
        ))}
      </div>

      {first === second ? (
        <div className="mt-3">
          <Note>Pick two different quantities, such as voltage and resistance.</Note>
        </div>
      ) : error ? (
        <div className="mt-3">
          <Note>{error}</Note>
        </div>
      ) : null}

      {results ? (
        <div className="mt-5 rounded-xl border border-line">
          {(Object.keys(results) as Quantity[]).map((key) => {
            const isKnown = key === first || key === second;
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-3 border-b border-line/60 px-3 py-2 last:border-0"
              >
                <span className="text-[12px] capitalize text-muted">
                  {key}
                  {isKnown ? " (given)" : ""}
                </span>
                <span className="font-mono text-sm text-ink">
                  {format(results[key])} {UNITS[key]}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <Stats
          items={[
            { label: "given", value: `${UNITS[first]} and ${UNITS[second]}` },
            { label: "solved", value: results ? "V, I, R, P" : "—" },
          ]}
        />
        <CopyButton value={summary} label="Copy result" />
      </div>

      <div className="mt-4 rounded-xl border border-line bg-bg p-3">
        <p className="text-[11px] uppercase tracking-wide text-muted">Formulas</p>
        <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {FORMULAS.map((formula) => (
            <div key={formula.text} className="flex items-baseline justify-between gap-2">
              <span className="text-[12px] text-muted">{formula.label}</span>
              <code className="font-mono text-[12px] text-ink">{formula.text}</code>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-3 text-[11.5px] text-muted">
        Units are SI: volts, amps, ohms and watts. Change a milliamp or kilohm value into amps or
        ohms before you type it.
      </p>
    </div>
  );
}
