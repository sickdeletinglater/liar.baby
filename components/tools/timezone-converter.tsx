"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note } from "@/components/ui";
import {
  currentLocalInput,
  dayDelta,
  wallTimeToInstant,
  zoneDay,
  zoneHour,
  zoneList,
  zoneTime,
} from "@/lib/calc/timezone";

export default function TimezoneConverter() {
  const zones = useMemo(zoneList, []);
  const local = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    [],
  );
  const [when, setWhen] = useState(currentLocalInput);
  const [base, setBase] = useState(local);
  const [picked, setPicked] = useState<string[]>([
    local,
    "Europe/London",
    "America/New_York",
    "Asia/Tokyo",
  ]);

  const instant = wallTimeToInstant(when, base);
  const unique = [...new Set([base, ...picked])];
  const times = instant
    ? unique.map((zone) => ({
        zone,
        time: zoneTime(instant, zone),
        day: zoneDay(instant, zone),
        delta: dayDelta(instant, base, zone),
        hour: zoneHour(instant, zone),
      }))
    : [];
  const copyText = times.map((item) => `${item.zone}: ${item.time} ${item.day}`).join("\n");

  function addZone() {
    const next = zones.find((zone) => !unique.includes(zone));
    if (next && picked.length < 7) setPicked([...picked, next]);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date and time">
          <input
            type="datetime-local"
            className="field font-mono text-sm"
            value={when}
            onChange={(event) => setWhen(event.target.value)}
          />
        </Field>
        <Field label="Time in this zone">
          <select className="field" value={base} onChange={(event) => setBase(event.target.value)}>
            {zones.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {instant ? (
        <>
          <ul className="mt-5 space-y-1.5">
            {times.map((item) => (
              <li
                key={item.zone}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-line bg-bg px-3 py-2"
              >
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{item.zone}</span>
                <span className="font-mono text-sm text-ink">{item.time}</span>
                <span className="text-[12px] text-muted">
                  {item.day}
                  {item.delta !== 0 ? ` (${item.delta > 0 ? "+" : ""}${item.delta} d)` : ""}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    item.hour >= 9 && item.hour < 18
                      ? "bg-accent/15 text-accent"
                      : "bg-[var(--color-panel)] text-muted"
                  }`}
                >
                  {item.hour >= 9 && item.hour < 18 ? "work hours" : "outside 9-5"}
                </span>
                {item.zone !== base && picked.length > 1 ? (
                  <button
                    type="button"
                    aria-label={`Remove ${item.zone}`}
                    onClick={() => setPicked(picked.filter((zone) => zone !== item.zone))}
                    className="text-muted transition-colors hover:text-ink"
                  >
                    ×
                  </button>
                ) : null}
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              className="btn btn-ghost text-[12px]"
              onClick={addZone}
              disabled={picked.length >= 7}
            >
              Add zone
            </button>
            <CopyButton value={copyText} label="Copy times" />
          </div>
        </>
      ) : (
        <div className="mt-4">
          <Note>Pick a valid date and time to see the other zones.</Note>
        </div>
      )}
    </div>
  );
}
