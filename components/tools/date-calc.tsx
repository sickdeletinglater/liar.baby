"use client";

import { useState } from "react";
import { CopyButton, Field, Note, Segmented } from "@/components/ui";

type DateParts = { year: number; month: number; day: number };
type Unit = "days" | "weeks" | "months" | "years";

const DAY = 86_400_000;

function parseDate(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function toISO(parts: DateParts): string {
  return `${String(parts.year).padStart(4, "0")}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

function toUtc(parts: DateParts): number {
  return Date.UTC(parts.year, parts.month - 1, parts.day);
}

function fromUtc(time: number): DateParts {
  const date = new Date(time);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

function shift(parts: DateParts, amount: number, unit: Unit): DateParts {
  const sign = amount < 0 ? -1 : 1;
  const size = Math.abs(Math.round(amount));
  if (unit === "days") return fromUtc(toUtc(parts) + sign * size * DAY);
  if (unit === "weeks") return fromUtc(toUtc(parts) + sign * size * 7 * DAY);

  const months = unit === "months" ? size : size * 12;
  const total = (parts.year * 12 + (parts.month - 1)) + sign * months;
  const year = Math.floor(total / 12);
  const month = total - year * 12 + 1;
  return { year, month, day: Math.min(parts.day, daysInMonth(year, month)) };
}

function readable(parts: DateParts): string {
  return new Date(toUtc(parts)).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function todayISO(): string {
  const now = new Date();
  return toISO({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
}

function workingDays(start: DateParts, end: DateParts): number {
  const from = toUtc(start);
  const to = toUtc(end);
  const step = from <= to ? DAY : -DAY;
  let count = 0;
  for (let time = from; time !== to; time += step) {
    const day = new Date(time).getUTCDay();
    if (day !== 0 && day !== 6) count += 1;
  }
  return count;
}

export default function DateCalc() {
  const [mode, setMode] = useState<"shift" | "between">("shift");
  const [base, setBase] = useState(todayISO);
  const [amount, setAmount] = useState("30");
  const [unit, setUnit] = useState<Unit>("days");
  const [start, setStart] = useState(todayISO);
  const [end, setEnd] = useState(todayISO);

  const baseParts = parseDate(base);
  const startParts = parseDate(start);
  const endParts = parseDate(end);
  const steps = Number(amount);
  const amountOk = Number.isFinite(steps) && amount.trim() !== "";

  const result =
    mode === "shift" && baseParts && amountOk ? shift(baseParts, steps, unit) : null;

  const days = startParts && endParts ? Math.round((toUtc(endParts) - toUtc(startParts)) / DAY) : null;
  const weeks = days === null ? null : Math.round((days / 7) * 100) / 100;
  const workdays = startParts && endParts ? workingDays(startParts, endParts) : null;

  return (
    <div className="card p-5 sm:p-6">
      <Segmented
        label="Date calculation"
        value={mode}
        onChange={setMode}
        options={[
          { value: "shift", label: "Add or subtract" },
          { value: "between", label: "Between dates" },
        ]}
      />

      {mode === "shift" ? (
        <>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Start date">
              <input
                type="date"
                className="field font-mono text-sm"
                value={base}
                onChange={(event) => setBase(event.target.value)}
                aria-label="Start date"
              />
            </Field>
            <Field label="Amount" hint="negative subtracts">
              <input
                type="number"
                className="field font-mono text-sm"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                aria-label="Amount to add or subtract"
              />
            </Field>
            <Field label="Unit">
              <select
                className="field text-sm"
                value={unit}
                onChange={(event) => setUnit(event.target.value as Unit)}
                aria-label="Unit"
              >
                <option value="days">Days</option>
                <option value="weeks">Weeks</option>
                <option value="months">Months</option>
                <option value="years">Years</option>
              </select>
            </Field>
          </div>

          {!baseParts ? (
            <div className="mt-4">
              <Note>Pick a start date first.</Note>
            </div>
          ) : result ? (
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] text-muted">Result date</p>
                  <code className="font-mono text-sm text-ink">{toISO(result)}</code>
                </div>
                <CopyButton value={toISO(result)} className="btn-ghost px-2 py-1 text-[11px]" />
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] text-muted">Written out</p>
                  <p className="text-sm text-ink">{readable(result)}</p>
                </div>
                <CopyButton value={readable(result)} className="btn-ghost px-2 py-1 text-[11px]" />
              </div>
            </div>
          ) : null}
        </>
      ) : (
        <>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="First date">
              <input
                type="date"
                className="field font-mono text-sm"
                value={start}
                onChange={(event) => setStart(event.target.value)}
                aria-label="First date"
              />
            </Field>
            <Field label="Second date">
              <input
                type="date"
                className="field font-mono text-sm"
                value={end}
                onChange={(event) => setEnd(event.target.value)}
                aria-label="Second date"
              />
            </Field>
          </div>

          {days === null ? (
            <div className="mt-4">
              <Note>Pick both dates to see the distance.</Note>
            </div>
          ) : (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {[
                { label: "Days", value: `${days}` },
                { label: "Weeks", value: `${weeks}` },
                { label: "Working days, Monday to Friday", value: `${workdays}` },
                {
                  label: "Direction",
                  value: days === 0 ? "same day" : days > 0 ? "second date is later" : "second date is earlier",
                },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] text-muted">{item.label}</p>
                    <code className="font-mono text-sm text-ink">{item.value}</code>
                  </div>
                  <CopyButton value={item.value} className="btn-ghost px-2 py-1 text-[11px]" />
                </div>
              ))}
            </div>
          )}

          <p className="mt-3 text-[12px] leading-relaxed text-muted">
            Working days count Monday to Friday and skip weekends. Public holidays are not counted.
          </p>
        </>
      )}
    </div>
  );
}
