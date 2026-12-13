"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Segmented, Stats } from "@/components/ui";
import { makeRows, rowsToCsv, type FakeRow } from "@/lib/dev/fake-data";
import { downloadText } from "@/lib/utils";

type Format = "json" | "csv";

const FORMATS: { value: Format; label: string }[] = [
  { value: "json", label: "JSON" },
  { value: "csv", label: "CSV" },
];

export default function FakeData() {
  const [count, setCount] = useState(10);
  const [format, setFormat] = useState<Format>("json");
  const [seed, setSeed] = useState(0);

  const rows = useMemo(
    () => makeRows(Math.min(200, Math.max(1, Math.round(count) || 1))),
    [count, seed],
  );
  const output = useMemo(
    () => (format === "json" ? JSON.stringify(rows, null, 2) : rowsToCsv(rows)),
    [rows, format],
  );

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Rows" className="w-28">
          <input
            type="number"
            className="field"
            min={1}
            max={200}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
          />
        </Field>
        <div className="pb-1">
          <Segmented label="Output format" value={format} onChange={setFormat} options={FORMATS} />
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setSeed((value) => value + 1)}>
          Generate
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="label">Preview</span>
        <div className="flex gap-2">
          <CopyButton value={output} label="Copy" />
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            disabled={!output}
            onClick={() => downloadText(output, format === "json" ? "people.json" : "people.csv", format === "json" ? "application/json" : "text/csv")}
          >
            Download
          </button>
        </div>
      </div>

      <pre className="mt-2 min-h-72 max-h-[30rem] overflow-auto whitespace-pre rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-ink/90">
        {output}
      </pre>

      <div className="mt-4">
        <Stats
          items={[
            { label: "rows", value: String(rows.length) },
            { label: "columns", value: String(Object.keys(rows[0] as FakeRow).length) },
            { label: "bytes", value: String(new TextEncoder().encode(output).length) },
          ]}
        />
      </div>
    </div>
  );
}
