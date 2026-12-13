"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Note, Stats } from "@/components/ui";
import { parseTable, toMarkdown, type TableAlign } from "@/lib/text/table";
import { downloadText } from "@/lib/utils";

const SAMPLE = `name\trole\tcity
Ada\tengineer\tLondon
Grace\tadmiral\tNew York`;

const ALIGNS: { value: TableAlign; label: string }[] = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
];

export default function MarkdownTable() {
  const [input, setInput] = useState(SAMPLE);
  const [hasHeader, setHasHeader] = useState(true);
  const [aligns, setAligns] = useState<TableAlign[]>([]);

  const parsed = useMemo(() => parseTable(input, hasHeader), [input, hasHeader]);
  const table = "error" in parsed ? null : parsed;
  const markdown = table
    ? toMarkdown(
        table.header,
        table.rows,
        table.header.map((_, index) => aligns[index] ?? "left"),
      )
    : "";

  function setAlign(index: number, value: TableAlign) {
    setAligns((current) => {
      const next = [...current];
      next[index] = value;
      return next;
    });
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Check label="First row is the header" checked={hasHeader} onChange={setHasHeader} />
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

      <Field label="Rows" hint="tab, comma or pipe" className="mt-4">
        <textarea
          className="field min-h-40 resize-y font-mono text-xs leading-relaxed"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={SAMPLE}
          aria-label="Rows to convert"
        />
      </Field>

      {"error" in parsed ? (
        <div className="mt-4">
          <Note>{parsed.error}</Note>
        </div>
      ) : null}

      {table ? (
        <div className="mt-4 flex flex-wrap items-end gap-3">
          {table.header.map((name, index) => (
            <label key={`${index}-${name}`} className="space-y-1">
              <span className="block text-[11px] text-muted">{name || `Column ${index + 1}`}</span>
              <select
                className="field h-9 w-28 text-xs"
                value={aligns[index] ?? "left"}
                onChange={(event) => setAlign(index, event.target.value as TableAlign)}
                aria-label={`Alignment for ${name || `column ${index + 1}`}`}
              >
                {ALIGNS.map((align) => (
                  <option key={align.value} value={align.value}>
                    {align.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      ) : null}

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="label">Markdown</span>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn px-2 py-1 text-[11px]"
              onClick={() => downloadText(markdown, "table.md")}
              disabled={!markdown}
            >
              Download
            </button>
            <CopyButton value={markdown} className="px-2 py-1 text-[11px]" />
          </div>
        </div>
        <pre className="mt-1.5 max-h-[360px] overflow-auto whitespace-pre rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-ink/90">
          {markdown || <span className="text-muted">—</span>}
        </pre>
      </div>

      {table ? (
        <div className="mt-4">
          <Stats
            items={[
              { label: "columns", value: String(table.header.length) },
              { label: "rows", value: String(table.rows.length) },
              { label: "separator", value: table.delimiter },
            ]}
          />
        </div>
      ) : null}
    </div>
  );
}
