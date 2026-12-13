"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import { downloadText } from "@/lib/utils";

type SortMode = "az" | "za" | "length" | "numeric";

const SAMPLE = `banana
apple
Cherry
apple
date`;
const MODES: { value: SortMode; label: string }[] = [
  { value: "az", label: "A → Z" },
  { value: "za", label: "Z → A" },
  { value: "length", label: "Length" },
  { value: "numeric", label: "Numeric" },
];

export default function LineSorter() {
  const [text, setText] = useState(SAMPLE);
  const [mode, setMode] = useState<SortMode>("az");
  const [ignoreCase, setIgnoreCase] = useState(true);
  const [dedupe, setDedupe] = useState(true);
  const [trimBlank, setTrimBlank] = useState(true);

  const result = useMemo(() => {
    const inputLines = text.replace(/\r\n?/g, "\n").split("\n");
    let lines = trimBlank ? inputLines.filter((line) => line.trim()) : inputLines;
    const blankRemoved = inputLines.length - lines.length;

    let duplicates = 0;
    if (dedupe) {
      const seen = new Set<string>();
      lines = lines.filter((line) => {
        const key = ignoreCase ? line.toLowerCase() : line;
        if (seen.has(key)) {
          duplicates += 1;
          return false;
        }
        seen.add(key);
        return true;
      });
    }

    const collator = new Intl.Collator(undefined, {
      sensitivity: ignoreCase ? "accent" : "variant",
    });
    const numeric = (line: string) => {
      const value = Number.parseFloat(line.replace(/[^\d.+-]/g, ""));
      return Number.isFinite(value) ? value : null;
    };

    const sorted = [...lines];
    if (mode === "numeric") {
      sorted.sort((a, b) => {
        const left = numeric(a);
        const right = numeric(b);
        if (left !== null && right !== null) return left - right;
        if (left !== null) return -1;
        if (right !== null) return 1;
        return collator.compare(a, b);
      });
    } else if (mode === "length") {
      sorted.sort((a, b) => a.length - b.length || collator.compare(a, b));
    } else {
      sorted.sort((a, b) => collator.compare(a, b));
      if (mode === "za") sorted.reverse();
    }

    return {
      lines: sorted,
      inputCount: inputLines.filter((line) => line.trim()).length,
      blankRemoved,
      duplicates,
    };
  }, [text, mode, ignoreCase, dedupe, trimBlank]);

  const output = result.lines.join("\n");

  function shuffle() {
    const lines = [...result.lines];
    for (let index = lines.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      [lines[index], lines[swap]] = [lines[swap], lines[index]];
    }
    setText(lines.join("\n"));
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Sort order" value={mode} onChange={setMode} options={MODES} />
        <div className="flex gap-2">
          <button
            type="button"
            className="btn px-2 py-1 text-[11px]"
            onClick={shuffle}
            disabled={!result.lines.length}
          >
            Shuffle
          </button>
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

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Check label="Ignore case" checked={ignoreCase} onChange={setIgnoreCase} />
        <Check label="Remove duplicates" checked={dedupe} onChange={setDedupe} />
        <Check label="Drop blank lines" checked={trimBlank} onChange={setTrimBlank} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Field label="Lines">
          <textarea
            className="field min-h-[260px] resize-y font-mono text-xs leading-relaxed"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={"One item per line."}
            aria-label="Lines to sort"
          />
        </Field>

        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="label">Sorted</span>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn px-2 py-1 text-[11px]"
                onClick={() => downloadText(output, "sorted.txt")}
                disabled={!output}
              >
                Download
              </button>
              <CopyButton value={output} className="px-2 py-1 text-[11px]" />
            </div>
          </div>
          <pre className="mt-1.5 min-h-[260px] whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-ink/90">
            {output || <span className="text-muted">—</span>}
          </pre>
        </div>
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "lines in", value: String(result.inputCount) },
            { label: "lines out", value: String(result.lines.length) },
            { label: "duplicates", value: String(result.duplicates) },
            { label: "blank", value: String(result.blankRemoved) },
          ]}
        />
      </div>

      {result.inputCount === 0 ? (
        <div className="mt-4">
          <Note>Add at least one line of text.</Note>
        </div>
      ) : null}
    </div>
  );
}
