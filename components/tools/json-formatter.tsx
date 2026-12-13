"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import { downloadText, formatBytes } from "@/lib/utils";

type Indent = "2" | "4" | "tab";
type View = "pretty" | "min";

const SAMPLE = `{
  "name": "liar",
  "url": "https://liar.baby",
  "tools": ["base64", "json", "qr"],
  "local": true
}`;

function sortDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, sortDeep((value as Record<string, unknown>)[key])]),
    );
  }
  return value;
}

function countKeys(value: unknown): number {
  if (Array.isArray(value)) {
    return value.reduce<number>((total, item) => total + countKeys(item), 0);
  }
  if (value && typeof value === "object") {
    return Object.entries(value).reduce<number>(
      (total, [, item]) => total + 1 + countKeys(item),
      0,
    );
  }
  return 0;
}

export default function JsonFormatter() {
  const [input, setInput] = useState("");
  const [indent, setIndent] = useState<Indent>("2");
  const [view, setView] = useState<View>("pretty");
  const [sortKeys, setSortKeys] = useState(false);

  const parsed = useMemo(() => {
    if (!input.trim()) return { data: undefined as unknown, error: "", empty: true };
    try {
      return { data: JSON.parse(input) as unknown, error: "", empty: false };
    } catch (cause) {
      return {
        data: undefined as unknown,
        error: cause instanceof Error ? cause.message : "Invalid JSON.",
        empty: false,
      };
    }
  }, [input]);

  const output = useMemo(() => {
    if (parsed.empty || parsed.error) return "";
    const data = sortKeys ? sortDeep(parsed.data) : parsed.data;
    if (view === "min") return JSON.stringify(data);
    return JSON.stringify(data, null, indent === "tab" ? "\t" : Number(indent));
  }, [parsed, sortKeys, view, indent]);

  const inputBytes = new TextEncoder().encode(input).length;
  const outputBytes = new TextEncoder().encode(output).length;
  const keys = parsed.empty || parsed.error ? 0 : countKeys(parsed.data);

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Output style"
          value={view}
          onChange={setView}
          options={[
            { value: "pretty", label: "Format" },
            { value: "min", label: "Minify" },
          ]}
        />
        <select
          className="field w-auto py-1.5 text-xs"
          value={indent}
          aria-label="Indent"
          disabled={view === "min"}
          onChange={(event) => setIndent(event.target.value as Indent)}
        >
          <option value="2">2 spaces</option>
          <option value="4">4 spaces</option>
          <option value="tab">Tabs</option>
        </select>
        <Check label="Sort keys" checked={sortKeys} onChange={setSortKeys} />
        <div className="ml-auto flex items-center gap-2">
          {parsed.empty ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">waiting</span>
          ) : parsed.error ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-red-300">invalid</span>
          ) : (
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">valid</span>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="label">Input</span>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-ghost px-2 py-1 text-[11px]"
                onClick={() => setInput(SAMPLE)}
              >
                Sample
              </button>
              <button
                type="button"
                className="btn btn-ghost px-2 py-1 text-[11px]"
                onClick={() => setInput("")}
                disabled={!input}
              >
                Clear
              </button>
            </div>
          </div>
          <textarea
            className="field min-h-80 resize-y font-mono text-xs leading-relaxed"
            value={input}
            spellCheck={false}
            onChange={(event) => setInput(event.target.value)}
            placeholder='{"hello": "world"}'
            aria-label="JSON input"
          />
          <Stats
            items={[
              { label: "bytes", value: inputBytes ? formatBytes(inputBytes) : "—" },
              { label: "lines", value: input ? String(input.split("\n").length) : "—" },
            ]}
          />
          {parsed.error ? <Note>{parsed.error}</Note> : null}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="label">Output</span>
            <div className="flex gap-2">
              <CopyButton value={output} />
              <button
                type="button"
                className="btn px-2 py-1 text-[11px]"
                onClick={() => downloadText(output, "formatted.json", "application/json")}
                disabled={!output}
              >
                Download
              </button>
            </div>
          </div>
          <pre className="min-h-80 max-h-[34rem] overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-ink/90">
            {output || <span className="text-muted">Output appears here.</span>}
          </pre>
          <Stats
            items={[
              { label: "bytes", value: outputBytes ? formatBytes(outputBytes) : "—" },
              { label: "keys", value: keys ? String(keys) : "—" },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
