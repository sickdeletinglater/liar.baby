"use client";

import { useState } from "react";
import { CopyButton, Segmented, Stats } from "@/components/ui";
import { spellNato, unspellNato } from "@/lib/text/nato";
import { downloadText } from "@/lib/utils";

type Mode = "encode" | "decode";

const MODES: { value: Mode; label: string }[] = [
  { value: "encode", label: "Encode" },
  { value: "decode", label: "Decode" },
];

const SAMPLE = "SOS 42";

export default function NatoPhonetic() {
  const [input, setInput] = useState(SAMPLE);
  const [mode, setMode] = useState<Mode>("encode");

  const output = mode === "encode" ? spellNato(input) : unspellNato(input);
  const words = input.trim() ? input.trim().split(/\s+/).length : 0;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">{mode === "encode" ? "Text" : "NATO words"}</span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => {
              setMode("encode");
              setInput(SAMPLE);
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
            onClick={() => downloadText(output, "nato-phonetic.txt")}
            disabled={!output}
          >
            Download
          </button>
          <CopyButton value={output} label="Copy" className="px-2 py-1 text-[11px]" />
        </div>
      </div>

      <div className="mt-3">
        <Segmented label="NATO mode" value={mode} onChange={setMode} options={MODES} />
      </div>

      <textarea
        className="field mt-3 min-h-40 w-full resize-y text-sm leading-relaxed"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder={mode === "encode" ? "Type text or a call sign." : "Type NATO words."}
        aria-label={mode === "encode" ? "Text to spell" : "NATO words to read"}
        spellCheck={false}
      />

      <div className="mt-5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="label">{mode === "encode" ? "NATO alphabet" : "Text"}</span>
          <span className="text-[11px] text-muted">A–Z and 0–9</span>
        </div>
        <div
          className="mt-2 min-h-24 whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-4 font-mono text-sm leading-loose text-ink"
          aria-live="polite"
        >
          {output || <span className="text-muted">The result appears here.</span>}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "characters", value: input.length.toLocaleString() },
            { label: "words", value: words.toLocaleString() },
          ]}
        />
      </div>

    </div>
  );
}
