"use client";

import { useMemo, useState } from "react";
import { CopyButton, Stats } from "@/components/ui";
import dictionaryJson from "@/lib/text/shavian-core.json";
import { toText, transcribe, type Lookup } from "@/lib/text/ipa";
import { downloadText } from "@/lib/utils";

const DICTIONARY = dictionaryJson as Record<string, string[]>;

const lookup: Lookup = (word) => DICTIONARY[word];

const SAMPLE = "The quick brown fox jumps over the lazy dog.";

export default function IpaTranscriber() {
  const [input, setInput] = useState(SAMPLE);

  const tokens = useMemo(() => transcribe(input, lookup), [input]);
  const words = tokens.filter((token) => token.type === "word");
  const output = input.trim() ? `/${toText(tokens)}/` : "";

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">English text</span>
        <div className="flex flex-wrap gap-2">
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
          <button
            type="button"
            className="btn px-2 py-1 text-[11px]"
            onClick={() => downloadText(output, "ipa-transcription.txt")}
            disabled={!output}
          >
            Download
          </button>
          <CopyButton value={output} label="Copy" className="px-2 py-1 text-[11px]" />
        </div>
      </div>

      <textarea
        className="field mt-3 min-h-40 w-full resize-y text-sm leading-relaxed"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="Type English text to transcribe."
        aria-label="English text to transcribe"
        spellCheck={false}
      />

      <div className="mt-5 rounded-xl border border-line bg-bg p-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="label">IPA</span>
          <span className="text-[11px] text-muted">General American</span>
        </div>
        <div
          className="mt-2 min-h-16 whitespace-pre-wrap break-words font-mono text-lg leading-loose text-ink"
          aria-live="polite"
        >
          {output || <span className="text-sm text-muted">The transcription appears here.</span>}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats items={[{ label: "words", value: words.length.toLocaleString() }]} />
      </div>

      {words.length ? (
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {words.map((word, index) => (
            <li
              key={`${word.value}-${index}`}
              className="rounded-xl border border-line bg-bg px-3 py-2"
            >
              <span className="text-sm text-ink">{word.value}</span>
              <p className="mt-1 font-mono text-sm text-accent-2">/{word.ipa}/</p>
            </li>
          ))}
        </ul>
      ) : null}

    </div>
  );
}
