"use client";

import { useState } from "react";
import { CopyButton, Segmented, Stats } from "@/components/ui";
import { toEnglish, toShavian } from "@/lib/text/shavian";
import { downloadText } from "@/lib/utils";

type Direction = "to-shavian" | "to-english";

const START = "Mankind, be vigilant; we loved you.";

const DIRECTIONS: { value: Direction; label: string }[] = [
  { value: "to-shavian", label: "To Shavian" },
  { value: "to-english", label: "To English" },
];

export default function ShavianTransliterator() {
  const [input, setInput] = useState(START);
  const [direction, setDirection] = useState<Direction>("to-shavian");

  const output = direction === "to-shavian" ? toShavian(input) : toEnglish(input);
  const words = input.trim() ? input.trim().split(/\s+/).length : 0;

  function swap() {
    if (!output) return;
    setInput(output);
    setDirection((current) => (current === "to-shavian" ? "to-english" : "to-shavian"));
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">{direction === "to-shavian" ? "English" : "Shavian"}</span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => {
              setInput(START);
              setDirection("to-shavian");
            }}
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
          <button
            type="button"
            className="btn px-2 py-1 text-[11px]"
            onClick={() => downloadText(output, "shavian.txt")}
            disabled={!output}
          >
            Download
          </button>
          <CopyButton value={output} label="Copy" className="px-2 py-1 text-[11px]" />
        </div>
      </div>

      <div className="mt-3">
        <Segmented
          label="Transliteration direction"
          value={direction}
          onChange={setDirection}
          options={DIRECTIONS}
        />
      </div>

      <textarea
        className="field mt-3 min-h-40 w-full resize-y text-sm leading-relaxed"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder={
          direction === "to-shavian" ? "Type English text." : "Paste Shavian text."
        }
        aria-label="Text to transliterate"
        spellCheck={false}
      />

      <div className="mt-5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="label">
            {direction === "to-shavian" ? "Shavian result" : "English result"}
          </span>
        </div>
        <div
          className="mt-2 min-h-32 whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-4 text-lg leading-loose text-ink"
          aria-live="polite"
        >
          {output || <span className="text-sm text-muted">The result appears here.</span>}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "characters", value: input.length.toLocaleString() },
            { label: "words", value: words.toLocaleString() },
          ]}
        />
        <button type="button" className="btn px-2 py-1 text-[11px]" onClick={swap} disabled={!output}>
          Swap
        </button>
      </div>

    </div>
  );
}
