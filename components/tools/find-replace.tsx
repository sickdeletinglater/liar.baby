"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Note, Stats } from "@/components/ui";
import { downloadText } from "@/lib/utils";

const SAMPLE = "The cat sat on the mat. The cat stayed there.";

type Result = { error: string } | { output: string; count: number };

function patternFor(find: string, matchCase: boolean, wholeWord: boolean, regex: boolean): RegExp | null {
  if (!find) return null;
  const source = regex ? find : find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(wholeWord ? `\\b(?:${source})\\b` : source, matchCase ? "g" : "gi");
}

export default function FindReplace() {
  const [text, setText] = useState(SAMPLE);
  const [find, setFind] = useState("cat");
  const [replacement, setReplacement] = useState("dog");
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [regex, setRegex] = useState(false);

  const result = useMemo<Result>(() => {
    let pattern: RegExp | null = null;
    try {
      pattern = patternFor(find, matchCase, wholeWord, regex);
    } catch {
      return { error: "The pattern is not a valid regular expression." };
    }
    if (!pattern) return { output: text, count: 0 };
    const matches = text.match(pattern)?.length ?? 0;
    return { output: text.replace(pattern, replacement), count: matches };
  }, [text, find, replacement, matchCase, wholeWord, regex]);

  const output = "output" in result ? result.output : "";
  const count = "count" in result ? result.count : 0;

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Find">
          <input
            className="field"
            value={find}
            onChange={(event) => setFind(event.target.value)}
            placeholder="Text or pattern"
          />
        </Field>
        <Field label="Replace with">
          <input
            className="field"
            value={replacement}
            onChange={(event) => setReplacement(event.target.value)}
            placeholder="Leave empty to delete"
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Check label="Match case" checked={matchCase} onChange={setMatchCase} />
        <Check label="Whole word" checked={wholeWord} onChange={setWholeWord} />
        <Check label="Regular expression" checked={regex} onChange={setRegex} />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <span className="label">Text</span>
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
        aria-label="Text to search"
      />

      {"error" in result ? (
        <div className="mt-4">
          <Note>{result.error}</Note>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <span className="label">Result</span>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn px-2 py-1 text-[11px]"
            onClick={() => downloadText(output, "replaced.txt")}
            disabled={!output}
          >
            Download
          </button>
          <CopyButton value={output} className="px-2 py-1 text-[11px]" />
        </div>
      </div>

      <pre className="mt-1.5 max-h-[320px] overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-ink/90">
        {output || <span className="text-muted">—</span>}
      </pre>

      <div className="mt-4">
        <Stats
          items={[
            { label: "matches", value: String(count) },
            { label: "characters", value: String([...output].length) },
            { label: "lines", value: String(output ? output.split("\n").length : 0) },
          ]}
        />
      </div>
    </div>
  );
}
