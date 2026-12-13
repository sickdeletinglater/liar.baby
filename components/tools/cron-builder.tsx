"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";
import { describeCron, nextRuns, parseCron } from "@/lib/dev/cron";

const PRESETS = [
  { label: "Every minute", value: "* * * * *" },
  { label: "Every 15 min", value: "*/15 * * * *" },
  { label: "Hourly", value: "0 * * * *" },
  { label: "Daily 09:00", value: "0 9 * * *" },
  { label: "Weekdays 09:00", value: "0 9 * * 1-5" },
  { label: "Mondays 09:00", value: "0 9 * * 1" },
  { label: "First of month", value: "0 0 1 * *" },
];

const runFormat = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default function CronBuilder() {
  const [expression, setExpression] = useState("0 9 * * 1-5");

  const parsed = useMemo(() => parseCron(expression), [expression]);
  const description = useMemo(() => describeCron(expression), [expression]);
  const runs = useMemo(
    () => (parsed.ok ? nextRuns(expression, 5) : []),
    [expression, parsed],
  );

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            onClick={() => setExpression("0 9 * * 1-5")}
          >
            Sample
          </button>
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            disabled={!expression}
            onClick={() => setExpression("")}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-5">
        <Field label="Cron expression">
          <input
            className="field font-mono text-base"
            value={expression}
            onChange={(event) => setExpression(event.target.value)}
            placeholder="0 9 * * 1-5"
            aria-label="Cron expression"
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="btn px-2.5 py-1 text-xs"
              onClick={() => setExpression(preset.value)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {parsed.ok ? (
        <div className="mt-5 rounded-xl border border-line bg-bg p-4">
          <span className="label">Reads as</span>
          <p className="mt-1 text-sm leading-relaxed text-ink">{description}</p>
        </div>
      ) : (
        <div className="mt-5">
          <Note>{parsed.error}</Note>
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_220px]">
        <div>
          <span className="label">Next 5 runs</span>
          {runs.length ? (
            <ol className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line">
              {runs.map((run) => (
                <li key={run.toISOString()} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="w-5 font-mono text-[10px] text-muted">
                    {runs.indexOf(run) + 1}
                  </span>
                  <time className="text-sm text-ink" dateTime={run.toISOString()}>
                    {runFormat.format(run)}
                  </time>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 rounded-xl border border-line bg-bg px-4 py-5 text-sm text-muted">
              No runs found.
            </p>
          )}
        </div>

        <div className="space-y-4">
          <Stats
            items={[
              { label: "fields", value: parsed.ok ? "5" : "—" },
              { label: "runs", value: String(runs.length) },
            ]}
          />
          <CopyButton value={expression} label="Copy" />
        </div>
      </div>

    </div>
  );
}
