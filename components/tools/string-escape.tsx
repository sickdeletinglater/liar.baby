"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Segmented, Stats } from "@/components/ui";
import { escapeFor, unescapeFor, type EscapeLanguage } from "@/lib/dev/string-escape";

type Direction = "escape" | "unescape";

const LANGUAGES: { value: EscapeLanguage; label: string }[] = [
  { value: "json", label: "JSON" },
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
  { value: "sql", label: "SQL" },
];

const DIRECTIONS: { value: Direction; label: string }[] = [
  { value: "escape", label: "Escape" },
  { value: "unescape", label: "Unescape" },
];

export default function StringEscape() {
  const [language, setLanguage] = useState<EscapeLanguage>("json");
  const [direction, setDirection] = useState<Direction>("escape");
  const [input, setInput] = useState("");

  const output = useMemo(
    () => (direction === "escape" ? escapeFor(input, language) : unescapeFor(input, language)),
    [input, language, direction],
  );

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented label="Language" value={language} onChange={setLanguage} options={LANGUAGES} />
        <Segmented label="Direction" value={direction} onChange={setDirection} options={DIRECTIONS} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Field label="Input" hint={`${input.length} characters`}>
          <textarea
            className="field min-h-52 resize-y font-mono text-xs leading-relaxed"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={direction === "escape" ? 'Type text with quotes, \\ and newlines' : "Paste escaped text"}
            spellCheck={false}
          />
        </Field>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="label">Output</span>
            <CopyButton value={output} label="Copy" />
          </div>
          <textarea
            readOnly
            value={output}
            aria-label="Escaped output"
            placeholder="The result appears here."
            className="field min-h-52 resize-y font-mono text-xs leading-relaxed"
          />
        </div>
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "characters", value: String(output.length) },
            { label: "bytes", value: String(new TextEncoder().encode(output).length) },
          ]}
        />
      </div>
    </div>
  );
}
