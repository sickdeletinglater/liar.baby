"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import { jsonToTypes } from "@/lib/dev/typescript";
import { downloadText } from "@/lib/utils";

const SAMPLE = `{
  "id": 42,
  "name": "Ada Lovelace",
  "active": true,
  "tags": ["math", "code"],
  "address": { "city": "London", "postcode": "W1A 1AA" },
  "orders": [
    { "id": 1, "total": 19.5, "note": "gift" },
    { "id": 2, "total": 4 }
  ]
}`;

type Mode = "interface" | "type";

const MODES: { value: Mode; label: string }[] = [
  { value: "interface", label: "Interfaces" },
  { value: "type", label: "Type aliases" },
];

export default function JsonToTypescript() {
  const [input, setInput] = useState(SAMPLE);
  const [root, setRoot] = useState("Root");
  const [mode, setMode] = useState<Mode>("interface");
  const [exported, setExported] = useState(true);
  const [readonly, setReadonly] = useState(false);

  const result = useMemo(() => {
    if (!input.trim()) return { code: "", count: 0, error: "" };
    try {
      const value = jsonToTypes(input, { root: root.trim() || "Root", mode, exported, readonly });
      return { ...value, error: "" };
    } catch (cause) {
      return {
        code: "",
        count: 0,
        error: cause instanceof Error ? cause.message : "This JSON could not be read.",
      };
    }
  }, [input, root, mode, exported, readonly]);

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Root type name" className="w-44">
          <input
            className="field"
            value={root}
            onChange={(event) => setRoot(event.target.value)}
            placeholder="Root"
            aria-label="Root type name"
            spellCheck={false}
          />
        </Field>
        <div className="pb-1">
          <Segmented label="Declaration style" value={mode} onChange={setMode} options={MODES} />
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 pb-2">
          <Check label="Export" checked={exported} onChange={setExported} />
          <Check label="Readonly" checked={readonly} onChange={setReadonly} />
        </div>
        <div className="ml-auto flex gap-2 pb-1">
          <button type="button" className="btn px-2.5 py-1 text-xs" onClick={() => setInput(SAMPLE)}>
            Sample
          </button>
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            disabled={!input}
            onClick={() => setInput("")}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Field label="JSON" hint={`${input.length} characters`}>
          <textarea
            className="field min-h-72 resize-y font-mono text-xs leading-relaxed"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            spellCheck={false}
            placeholder="Paste a JSON object or array"
          />
        </Field>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="label">TypeScript</span>
            <div className="flex gap-2">
              <CopyButton value={result.code} label="Copy" />
              <button
                type="button"
                className="btn px-2.5 py-1 text-xs"
                disabled={!result.code}
                onClick={() => downloadText(result.code, "types.ts", "text/typescript")}
              >
                Download
              </button>
            </div>
          </div>
          <pre className="min-h-72 max-h-[30rem] overflow-auto whitespace-pre rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-ink/90">
            {result.code || "Paste JSON to see the types."}
          </pre>
        </div>
      </div>

      {result.error ? (
        <div className="mt-4">
          <Note>{result.error}</Note>
        </div>
      ) : null}

      <div className="mt-4">
        <Stats
          items={[
            { label: "types", value: String(result.count) },
            { label: "lines", value: String(result.code ? result.code.split("\n").length : 0) },
          ]}
        />
      </div>
    </div>
  );
}
