"use client";

import { useState } from "react";
import { CopyButton, Field, Note, Segmented } from "@/components/ui";
import { fromRunes, toRunes } from "@/lib/text/runes";
import { downloadText } from "@/lib/utils";

type Direction = "to" | "from";

const DIRECTIONS: { value: Direction; label: string }[] = [
  { value: "to", label: "To runes" },
  { value: "from", label: "To Latin" },
];

const SAMPLE = "The old king sailed north.";

export default function Runes() {
  const [text, setText] = useState(SAMPLE);
  const [direction, setDirection] = useState<Direction>("to");

  const output = direction === "to" ? toRunes(text) : fromRunes(text);
  const lossy = direction === "from" && /[ᚲᚹᛃ]/.test(text);

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Direction" value={direction} onChange={setDirection} options={DIRECTIONS} />
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => setText(direction === "to" ? SAMPLE : toRunes(SAMPLE))}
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

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Field label={direction === "to" ? "Latin text" : "Runes"}>
          <textarea
            className="field min-h-40 resize-y text-sm leading-relaxed"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={direction === "to" ? "The old king sailed north." : "ᚦᛖ ᛟᛚᛞ ᚲᛁᛜ"}
            aria-label={direction === "to" ? "Latin text" : "Runic text"}
          />
        </Field>

        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="label">{direction === "to" ? "Elder Futhark" : "Latin"}</span>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn px-2 py-1 text-[11px]"
                onClick={() => downloadText(output, "runes.txt")}
                disabled={!output}
              >
                Download
              </button>
              <CopyButton value={output} className="px-2 py-1 text-[11px]" />
            </div>
          </div>
          <pre className="mt-1.5 min-h-40 whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-3 text-lg leading-relaxed text-ink/90">
            {output || <span className="text-sm text-muted">—</span>}
          </pre>
        </div>
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-muted">
        Digraphs become one rune: th → ᚦ, ng → ᛜ, ei → ᛇ. Elder Futhark has no separate letters for c, q,
        v, w or y, so those share a rune.
      </p>

      {lossy ? (
        <div className="mt-3">
          <Note>The way back is a best guess. ᚲ can stand for c, k or q, ᚹ for v or w, and ᛃ for j or y.</Note>
        </div>
      ) : null}
    </div>
  );
}
