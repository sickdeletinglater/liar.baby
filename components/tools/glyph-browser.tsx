"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Stats } from "@/components/ui";
import {
  categories,
  categoryForCode,
  codeLabel,
  codeText,
  codesForCategory,
  filterCodes,
  type GlyphFormat,
} from "@/lib/typography/glyphs";
import { cn } from "@/lib/utils";

const MAX_CELLS = 512;

export default function GlyphBrowser() {
  const [category, setCategory] = useState(categories[0]!.name);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(0x67);

  const allCodes = useMemo(
    () => filterCodes(codesForCategory(category), search),
    [category, search],
  );
  const codes = allCodes.slice(0, MAX_CELLS);
  const char = String.fromCodePoint(selected);
  const label = codeLabel(selected);
  const block = categoryForCode(selected) ?? category;
  const values: { label: string; value: string; format?: GlyphFormat }[] = [
    { label: "Character", value: char },
    { label: "HTML", value: codeText(selected, "html") },
    { label: "CSS", value: codeText(selected, "css") },
    { label: "JavaScript", value: codeText(selected, "js") },
  ];

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
        <Field label="Search">
          <input
            className="field"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Character or code"
            aria-label="Search glyphs"
          />
        </Field>
        <Field label="Block">
          <select
            className="field"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setSearch("");
            }}
          >
            {categories.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="label">
          {allCodes.length} characters
        </span>
        {allCodes.length > MAX_CELLS ? (
          <span className="text-[10px] text-muted">
            showing the first {MAX_CELLS}. Search to narrow it.
          </span>
        ) : null}
      </div>

      {codes.length ? (
        <div className="mt-2 grid max-h-[360px] grid-cols-8 gap-1 overflow-auto rounded-xl border border-line bg-bg p-2 sm:grid-cols-12 lg:grid-cols-16">
          {codes.map((code) => {
            const codeChar = String.fromCodePoint(code);
            return (
              <button
                key={code}
                type="button"
                title={`${codeLabel(code)} ${codeChar}`}
                aria-label={`${codeLabel(code)} ${codeChar}`}
                aria-pressed={code === selected}
                onClick={() => setSelected(code)}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-md border text-lg transition-colors",
                  code === selected
                    ? "border-accent bg-accent/15 text-ink"
                    : "border-transparent text-ink/80 hover:border-line-strong hover:bg-panel-2",
                )}
              >
                {codeChar}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="mt-3 rounded-xl border border-line bg-bg p-4 text-sm text-muted">
          No character matches that search in this block.
        </p>
      )}

      <div className="mt-5 grid gap-5 rounded-xl border border-line bg-bg p-4 sm:grid-cols-[150px_1fr]">
        <div className="flex aspect-square items-center justify-center rounded-xl border border-line bg-panel text-6xl text-ink">
          {selected === 0x20 ? "␠" : char}
        </div>
        <div className="min-w-0">
          <p className="font-mono text-2xl text-ink">{label}</p>
          <p className="mt-1 text-xs text-muted">{block}</p>
          <div className="mt-4 space-y-2">
            {values.map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <span className="w-20 shrink-0 font-mono text-[10px] uppercase tracking-wider text-muted">
                  {item.label}
                </span>
                <code className="min-w-0 flex-1 truncate rounded-md border border-line bg-panel px-2 py-1 font-mono text-xs text-ink/90">
                  {item.value}
                </code>
                <CopyButton value={item.value} label="Copy" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "block", value: category },
            { label: "selected", value: label },
            { label: "total", value: String(allCodes.length) },
          ]}
        />
      </div>
    </div>
  );
}
