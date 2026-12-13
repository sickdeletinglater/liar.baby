"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Stats } from "@/components/ui";
import { ulid, ulidTime } from "@/lib/dev/ulid";
import { downloadText } from "@/lib/utils";

const timeFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "medium",
});

export default function UlidGenerator() {
  const [count, setCount] = useState(5);
  const [monotonic, setMonotonic] = useState(false);
  const [seed, setSeed] = useState(0);

  const ids = useMemo(
    () =>
      Array.from({ length: Math.min(100, Math.max(1, Math.round(count) || 1)) }, () =>
        ulid({ monotonic }),
      ),
    [count, monotonic, seed],
  );
  const text = ids.join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-end gap-4">
        <Field label="How many" className="w-28">
          <input
            type="number"
            className="field"
            min={1}
            max={100}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
          />
        </Field>
        <button type="button" className="btn btn-primary" onClick={() => setSeed((value) => value + 1)}>
          Generate
        </button>
        <div className="pb-2">
          <Check label="Monotonic order" checked={monotonic} onChange={setMonotonic} />
        </div>
      </div>

      <div className="mt-5 divide-y divide-line rounded-lg border border-line">
        {ids.map((value, index) => {
          const time = ulidTime(value);
          return (
            <div key={value} className="flex items-center gap-3 px-3 py-2">
              <span className="w-6 font-mono text-[10px] text-muted/60">
                {String(index + 1).padStart(2, "0")}
              </span>
              <code className="min-w-0 flex-1 truncate font-mono text-xs text-ink/90">{value}</code>
              <span className="hidden text-[11px] text-muted sm:block">
                {time ? timeFormat.format(new Date(time)) : ""}
              </span>
              <CopyButton value={value} label="Copy" className="btn-ghost px-2 py-1 text-[11px]" />
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "count", value: String(ids.length) },
            { label: "length", value: "26" },
          ]}
        />
        <div className="flex gap-2">
          <CopyButton value={text} label="Copy all" />
          <button
            type="button"
            className="btn"
            onClick={() => downloadText(text, "ulids.txt")}
            disabled={!text}
          >
            Download
          </button>
        </div>
      </div>
    </div>
  );
}
