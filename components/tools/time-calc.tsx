"use client";

import { useState } from "react";
import { CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import { formatDuration, toDateTimeInput } from "@/lib/calc/core";

type Mode = "timestamp" | "arithmetic" | "timezone";
type DurationUnit = "seconds" | "minutes" | "hours" | "days" | "weeks";

const MODES: { value: Mode; label: string }[] = [
  { value: "timestamp", label: "Timestamp" },
  { value: "arithmetic", label: "Arithmetic" },
  { value: "timezone", label: "Timezone" },
];

const UNITS: { value: DurationUnit; label: string; seconds: number }[] = [
  { value: "seconds", label: "Seconds", seconds: 1 },
  { value: "minutes", label: "Minutes", seconds: 60 },
  { value: "hours", label: "Hours", seconds: 3_600 },
  { value: "days", label: "Days", seconds: 86_400 },
  { value: "weeks", label: "Weeks", seconds: 604_800 },
];

const LOCAL_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const EXTRA_ZONES = [
  "UTC",
  "America/Los_Angeles",
  "America/New_York",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Australia/Sydney",
];
const ZONES = [...new Set([LOCAL_ZONE, ...EXTRA_ZONES])];

function parseTimestamp(text: string): Date | undefined {
  const clean = text.trim();
  if (!clean) return undefined;
  if (/^-?\d+$/.test(clean)) {
    const value = Number(clean);
    if (!Number.isFinite(value)) return undefined;
    if (clean.length === 4) return new Date(value, 0, 1);
    return new Date(clean.length >= 12 ? value : value * 1000);
  }
  const date = new Date(clean);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function parseDateInput(text: string): Date | undefined {
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function zoneParts(date: Date, zone: string): { year: number; month: number; day: number; hour: number; minute: number; second: number } {
  const parts: Record<string, string> = {};
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  for (const part of formatter.formatToParts(date)) parts[part.type] = part.value;
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

function zoneOffset(date: Date, zone: string): number {
  const parts = zoneParts(date, zone);
  const wall = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return Math.round((wall - Math.floor(date.getTime() / 1000) * 1000) / 1000);
}

function zonedWallToDate(text: string, zone: string): Date | undefined {
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return undefined;
  const [, year, month, day, hour, minute] = match;
  const guess = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
  const first = zoneOffset(new Date(guess), zone);
  const second = zoneOffset(new Date(guess - first * 1000), zone);
  const date = new Date(guess - second * 1000);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function formatIn(date: Date, zone: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "full",
      timeStyle: "long",
      timeZone: zone,
    }).format(date);
  } catch {
    return "—";
  }
}

function zoneLabel(zone: string): string {
  return zone === LOCAL_ZONE ? `Local (${zone})` : zone;
}

function ValueRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-line/70 bg-bg px-3 py-2">
      <span className="w-24 shrink-0 text-[11px] text-muted">{label}</span>
      <code className="min-w-0 flex-1 break-all font-mono text-xs text-ink/90">{value || "—"}</code>
      <CopyButton value={value} label="Copy" className="shrink-0 px-2 py-1 text-[10px]" />
    </div>
  );
}

export default function TimeCalc() {
  const [mode, setMode] = useState<Mode>("timestamp");
  const [stamp, setStamp] = useState(() => toDateTimeInput(new Date()));
  const [base, setBase] = useState(() => toDateTimeInput(new Date()));
  const [amount, setAmount] = useState("1");
  const [unit, setUnit] = useState<DurationUnit>("hours");
  const [subtract, setSubtract] = useState(false);
  const [source, setSource] = useState(() => toDateTimeInput(new Date()));
  const [fromZone, setFromZone] = useState(LOCAL_ZONE);
  const [toZone, setToZone] = useState("UTC");

  const parsed = parseTimestamp(stamp);
  const start = parseDateInput(base);
  const unitSeconds = UNITS.find((item) => item.value === unit)?.seconds ?? 3_600;
  const amountValue = Number(amount.replace(",", "."));
  const delta = Number.isFinite(amountValue) ? amountValue * unitSeconds * (subtract ? -1 : 1) : undefined;
  const end = start && delta !== undefined ? new Date(start.getTime() + delta * 1000) : undefined;
  const zoned = zonedWallToDate(source, fromZone);

  return (
    <div className="card p-5 sm:p-6">
      <Segmented label="Time mode" value={mode} onChange={setMode} options={MODES} />

      {mode === "timestamp" ? (
        <div className="mt-5">
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Timestamp or date" hint="Date or timestamp" className="min-w-56 flex-1">
              <input
                className="field font-mono text-sm"
                value={stamp}
                onChange={(event) => setStamp(event.target.value)}
                placeholder="2024-01-01T09:30 or 1704091800"
                aria-label="Timestamp or date"
                spellCheck={false}
              />
            </Field>
            <button
              type="button"
              className="btn mb-0.5"
              onClick={() => setStamp(toDateTimeInput(new Date()))}
            >
              Now
            </button>
          </div>

          {stamp && !parsed ? (
            <div className="mt-4">
              <Note>This timestamp is not valid. Try an ISO date, a date string or Unix seconds.</Note>
            </div>
          ) : null}

          {parsed ? (
            <div className="mt-4 space-y-2">
              <ValueRow label="Local" value={formatIn(parsed, LOCAL_ZONE)} />
              <ValueRow label="ISO 8601" value={parsed.toISOString()} />
              <ValueRow label="UTC" value={formatIn(parsed, "UTC")} />
              <ValueRow label="Unix seconds" value={String(Math.floor(parsed.getTime() / 1000))} />
              <ValueRow label="Unix ms" value={String(parsed.getTime())} />
              <ValueRow label="RFC 822" value={parsed.toUTCString()} />
              <Stats
                items={[
                  { label: "zone", value: LOCAL_ZONE },
                  { label: "from now", value: formatDuration((parsed.getTime() - Date.now()) / 1000) },
                ]}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {mode === "arithmetic" ? (
        <div className="mt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Start date and time">
              <input
                type="datetime-local"
                className="field font-mono text-sm"
                value={base}
                onChange={(event) => setBase(event.target.value)}
                aria-label="Start date and time"
              />
            </Field>
            <div className="grid grid-cols-[1fr_1fr] gap-3">
              <Field label="Amount">
                <input
                  type="text"
                  inputMode="decimal"
                  className="field font-mono text-sm"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  aria-label="Duration amount"
                />
              </Field>
              <Field label="Unit">
                <select
                  className="field"
                  value={unit}
                  onChange={(event) => setUnit(event.target.value as DurationUnit)}
                  aria-label="Duration unit"
                >
                  {UNITS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>

          <div className="mt-3">
            <Segmented
              label="Direction"
              value={subtract ? "subtract" : "add"}
              onChange={(value) => setSubtract(value === "subtract")}
              options={[
                { value: "add", label: "Add" },
                { value: "subtract", label: "Subtract" },
              ]}
            />
          </div>

          {!start ? (
            <div className="mt-4">
              <Note>Choose a valid start date.</Note>
            </div>
          ) : null}
          {start && delta === undefined ? (
            <div className="mt-4">
              <Note>Enter a valid number for the duration.</Note>
            </div>
          ) : null}

          {start && end ? (
            <div className="mt-4 space-y-2">
              <ValueRow label="Result" value={formatIn(end, LOCAL_ZONE)} />
              <ValueRow label="ISO 8601" value={end.toISOString()} />
              <ValueRow label="UTC" value={formatIn(end, "UTC")} />
              <ValueRow label="Unix seconds" value={String(Math.floor(end.getTime() / 1000))} />
              <Stats
                items={[
                  { label: "difference", value: formatDuration(delta ?? 0) },
                  { label: "unit", value: unit },
                  { label: "direction", value: subtract ? "subtract" : "add" },
                ]}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {mode === "timezone" ? (
        <div className="mt-5">
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
            <Field label="Wall time">
              <input
                type="datetime-local"
                className="field font-mono text-sm"
                value={source}
                onChange={(event) => setSource(event.target.value)}
                aria-label="Wall time"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="From zone">
                <select
                  className="field text-xs"
                  value={fromZone}
                  onChange={(event) => setFromZone(event.target.value)}
                  aria-label="From timezone"
                >
                  {ZONES.map((zone) => (
                    <option key={zone} value={zone}>
                      {zoneLabel(zone)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="To zone">
                <select
                  className="field text-xs"
                  value={toZone}
                  onChange={(event) => setToZone(event.target.value)}
                  aria-label="To timezone"
                >
                  {ZONES.map((zone) => (
                    <option key={zone} value={zone}>
                      {zoneLabel(zone)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>

          {!zoned ? (
            <div className="mt-4">
              <Note>Choose a valid wall time.</Note>
            </div>
          ) : null}

          {zoned ? (
            <div className="mt-4 space-y-2">
              <ValueRow label={zoneLabel(fromZone)} value={formatIn(zoned, fromZone)} />
              <ValueRow label={zoneLabel(toZone)} value={formatIn(zoned, toZone)} />
              <ValueRow label="ISO 8601" value={zoned.toISOString()} />
              <Stats
                items={[
                  { label: "instant", value: `${Math.floor(zoned.getTime() / 1000)} unix` },
                  { label: "from", value: fromZone },
                  { label: "to", value: toZone },
                ]}
              />
            </div>
          ) : null}
        </div>
      ) : null}

    </div>
  );
}
