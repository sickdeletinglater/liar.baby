"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Stats } from "@/components/ui";
import { downloadText } from "@/lib/utils";

function randomUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function formatUuid(id: string, hyphens: boolean, braces: boolean, upper: boolean): string {
  let value = hyphens ? id : id.replace(/-/g, "");
  if (braces) value = `{${value}}`;
  return upper ? value.toUpperCase() : value;
}

export default function UuidGenerator() {
  const [count, setCount] = useState(5);
  const [upper, setUpper] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [braces, setBraces] = useState(false);
  const [seed, setSeed] = useState(0);

  const ids = useMemo(
    () => Array.from({ length: clampCount(count) }, randomUuid),
    [count, seed],
  );
  const values = useMemo(
    () => ids.map((id) => formatUuid(id, hyphens, braces, upper)),
    [ids, hyphens, braces, upper],
  );
  const text = values.join("\n");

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
        <div className="flex flex-wrap gap-x-5 gap-y-2 pb-2">
          <Check label="Upper case" checked={upper} onChange={setUpper} />
          <Check label="Hyphens" checked={hyphens} onChange={setHyphens} />
          <Check label="Braces" checked={braces} onChange={setBraces} />
        </div>
      </div>

      <div className="mt-5 divide-y divide-line rounded-lg border border-line">
        {values.map((value, index) => (
          <div key={`${value}-${index}`} className="flex items-center gap-3 px-3 py-2">
            <span className="w-6 font-mono text-[10px] text-muted/60">
              {String(index + 1).padStart(2, "0")}
            </span>
            <code className="min-w-0 flex-1 truncate font-mono text-xs text-ink/90">{value}</code>
            <CopyButton value={value} label="Copy" className="btn-ghost px-2 py-1 text-[11px]" />
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats items={[{ label: "count", value: String(values.length) }]} />
        <div className="flex gap-2">
          <CopyButton value={text} label="Copy all" />
          <button
            type="button"
            className="btn"
            onClick={() => downloadText(text, "uuids.txt")}
            disabled={!text}
          >
            Download
          </button>
        </div>
      </div>
    </div>
  );
}

function clampCount(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(100, Math.max(1, Math.round(value)));
}
