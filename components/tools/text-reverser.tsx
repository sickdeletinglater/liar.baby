"use client";

import { useState } from "react";
import { CopyButton, Stats } from "@/components/ui";
import { reverseChars, reverseLines, reverseWords, upsideDown } from "@/lib/text/reverse";

const SAMPLE = "Small tools for small jobs.";

export default function TextReverser() {
  const [text, setText] = useState(SAMPLE);

  const rows = [
    { label: "Characters", value: reverseChars(text) },
    { label: "Word order", value: reverseWords(text) },
    { label: "Line order", value: reverseLines(text) },
    { label: "Upside down", value: upsideDown(text) },
  ];

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">Input</span>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => setText(SAMPLE)}
          >
            Sample
          </button>
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => setText("")}
            disabled={!text}
          >
            Clear
          </button>
        </div>
      </div>

      <textarea
        className="field mt-1.5 min-h-32 resize-y text-sm leading-relaxed"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Paste text here."
        aria-label="Text to reverse"
      />

      <div className="mt-4">
        <Stats
          items={[
            { label: "characters", value: String([...text].length) },
            { label: "words", value: String(words) },
            { label: "lines", value: String(text ? text.split("\n").length : 0) },
          ]}
        />
      </div>

      <div className="mt-4 divide-y divide-line border-y border-line">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start gap-4 py-3">
            <span className="w-32 shrink-0 pt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {row.label}
            </span>
            <p className="min-w-0 flex-1 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink/90">
              {row.value || <span className="text-muted">—</span>}
            </p>
            <CopyButton value={row.value} className="px-2 py-1 text-[11px]" />
          </div>
        ))}
      </div>
    </div>
  );
}
