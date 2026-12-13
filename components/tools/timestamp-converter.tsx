"use client";

import { useState } from "react";
import { CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";

type Unit = "seconds" | "milliseconds";

const UNITS: { value: Unit; label: string }[] = [
  { value: "seconds", label: "Seconds" },
  { value: "milliseconds", label: "Milliseconds" },
];

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function toLocalInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function parseStamp(text: string, unit: Unit): Date | null {
  const clean = text.trim();
  if (!/^-?\d+$/.test(clean)) return null;
  const value = Number(clean);
  if (!Number.isFinite(value)) return null;
  const digits = clean.replace("-", "").length;
  const asMs = digits >= 13 ? true : digits === 10 ? false : unit === "milliseconds";
  const ms = asMs ? value : value * 1000;
  const date = new Date(ms);
  return Number.isNaN(date.getTime()) ? null : date;
}

function relative(date: Date): string {
  const diff = date.getTime() - Date.now();
  const abs = Math.abs(diff);
  const format = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000_000],
    ["month", 2_592_000_000],
    ["week", 604_800_000],
    ["day", 86_400_000],
    ["hour", 3_600_000],
    ["minute", 60_000],
    ["second", 1_000],
  ];
  for (const [unit, size] of steps) {
    if (abs >= size) return format.format(Math.round(diff / size), unit);
  }
  return format.format(0, "second");
}

export default function TimestampConverter() {
  const [unit, setUnit] = useState<Unit>("seconds");
  const [stamp, setStamp] = useState("");
  const [local, setLocal] = useState("");
  const [date, setDate] = useState<Date | null>(null);
  const [error, setError] = useState("");

  function readStamp(value: string, nextUnit: Unit) {
    setStamp(value);
    if (!value.trim()) {
      setDate(null);
      setLocal("");
      setError("");
      return;
    }
    const parsed = parseStamp(value, nextUnit);
    if (!parsed) {
      setDate(null);
      setError("That is not a Unix time. Use whole seconds or milliseconds.");
      return;
    }
    setDate(parsed);
    setLocal(toLocalInput(parsed));
    setError("");
  }

  function readLocal(value: string) {
    setLocal(value);
    if (!value) {
      setStamp("");
      setDate(null);
      setError("");
      return;
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      setDate(null);
      setError("That date cannot be read.");
      return;
    }
    setDate(parsed);
    setStamp(String(unit === "seconds" ? Math.floor(parsed.getTime() / 1000) : parsed.getTime()));
    setError("");
  }

  function changeUnit(nextUnit: Unit) {
    setUnit(nextUnit);
    if (date) {
      setStamp(
        String(nextUnit === "seconds" ? Math.floor(date.getTime() / 1000) : date.getTime()),
      );
    }
  }

  function useNow() {
    const now = new Date();
    setDate(now);
    setLocal(toLocalInput(now));
    setStamp(String(unit === "seconds" ? Math.floor(now.getTime() / 1000) : now.getTime()));
    setError("");
  }

  function clear() {
    setStamp("");
    setLocal("");
    setDate(null);
    setError("");
  }

  const seconds = date ? String(Math.floor(date.getTime() / 1000)) : "";
  const millis = date ? String(date.getTime()) : "";

  const rows = date
    ? [
        { label: "Unix seconds", value: seconds },
        { label: "Unix milliseconds", value: millis },
        { label: "ISO 8601", value: date.toISOString() },
        { label: "UTC", value: date.toUTCString() },
        { label: "Your time zone", value: date.toLocaleString() },
        { label: "From now", value: relative(date) },
      ]
    : [];

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Unix time" hint="10 digits or 13 digits">
          <input
            type="text"
            inputMode="numeric"
            className="field font-mono"
            placeholder="1700000000"
            value={stamp}
            onChange={(event) => readStamp(event.target.value, unit)}
          />
        </Field>
        <Field label="Date and time" hint="your time zone">
          <input
            type="datetime-local"
            step={1}
            className="field"
            value={local}
            onChange={(event) => readLocal(event.target.value)}
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Segmented label="Unit" value={unit} onChange={changeUnit} options={UNITS} />
        <button type="button" className="btn btn-primary" onClick={useNow}>
          Use now
        </button>
        <button type="button" className="btn" onClick={clear}>
          Clear
        </button>
      </div>

      {error ? (
        <div className="mt-3">
          <Note>{error}</Note>
        </div>
      ) : null}

      {date ? (
        <>
          <div className="mt-5 divide-y divide-line rounded-lg border border-line">
            {rows.map((row) => (
              <div key={row.label} className="flex items-center gap-3 px-3 py-2">
                <span className="w-[7.5rem] shrink-0 text-[11px] text-muted">{row.label}</span>
                <code className="min-w-0 flex-1 truncate font-mono text-xs text-ink/90">
                  {row.value}
                </code>
                <CopyButton
                  value={row.value}
                  label="Copy"
                  className="btn-ghost px-2 py-1 text-[11px]"
                />
              </div>
            ))}
          </div>

          <div className="mt-4">
            <Stats
              items={[
                { label: "seconds", value: seconds },
                { label: "milliseconds", value: millis },
              ]}
            />
          </div>
        </>
      ) : (
        <p className="mt-5 rounded-xl border border-line bg-panel px-3 py-7 text-center text-xs text-muted">
          Paste a Unix time, or pick a date and time. Both sides stay in step.
        </p>
      )}
    </div>
  );
}
