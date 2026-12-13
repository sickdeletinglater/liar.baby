"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field } from "@/components/ui";

function splitWords(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/[_./\\-]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export default function CaseConverter() {
  const [text, setText] = useState("");
  const words = useMemo(() => splitWords(text), [text]);

  const cases = useMemo(
    () => [
      { label: "UPPER CASE", value: text.toUpperCase() },
      { label: "lower case", value: text.toLowerCase() },
      {
        label: "Title Case",
        value: text.replace(/(^|\s)([a-z])/g, (_, space: string, letter: string) => space + letter.toUpperCase()),
      },
      {
        label: "Sentence case",
        value: text
          .toLowerCase()
          .replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (match) => match.toUpperCase()),
      },
      { label: "camelCase", value: words.map((word, index) => (index ? capitalize(word) : word.toLowerCase())).join("") },
      { label: "PascalCase", value: words.map(capitalize).join("") },
      { label: "snake_case", value: words.map((word) => word.toLowerCase()).join("_") },
      { label: "kebab-case", value: words.map((word) => word.toLowerCase()).join("-") },
      { label: "CONSTANT_CASE", value: words.map((word) => word.toUpperCase()).join("_") },
    ],
    [text, words],
  );

  return (
    <div className="card p-5 sm:p-6">
      <Field label="Input">
        <textarea
          className="field min-h-40 resize-y text-sm leading-relaxed"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Paste text here."
        />
      </Field>

      <div className="mt-5 divide-y divide-line border-y border-line">
        {cases.map((item) => (
          <div key={item.label} className="flex items-start gap-4 py-3">
            <span className="w-32 shrink-0 pt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {item.label}
            </span>
            <p className="min-w-0 flex-1 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink/90">
              {item.value || <span className="text-muted">—</span>}
            </p>
            <CopyButton value={item.value} className="px-2 py-1 text-[11px]" />
          </div>
        ))}
      </div>

    </div>
  );
}
