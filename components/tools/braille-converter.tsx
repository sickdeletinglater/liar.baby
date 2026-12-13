"use client";

import { useState } from "react";
import { CopyButton, Segmented, Stats } from "@/components/ui";
import { cell, fromBraille, looksLikeBraille, toBraille } from "@/lib/text/braille";
import { downloadText } from "@/lib/utils";

type Mode = "auto" | "to-braille" | "to-text";

const MODES: { value: Mode; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "to-braille", label: "To braille" },
  { value: "to-text", label: "To text" },
];

const SAMPLE = "Hello, world!";

export default function BrailleConverter() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<Mode>("auto");
  const [dotSet, setDotSet] = useState<number[]>([]);

  const toText = mode === "to-text" || (mode === "auto" && looksLikeBraille(input));
  const output = toText ? fromBraille(input) : toBraille(input);
  const braille = toText ? input : output;
  const cells = [...braille].filter((character) => !/\s/.test(character)).length;
  const words = input.trim() ? input.trim().split(/\s+/).length : 0;
  const showKeyboard = toText || !input.trim();
  const preview = cell([...dotSet].sort((a, b) => a - b).join(""));

  function toggleDot(dot: number) {
    setDotSet((current) =>
      current.includes(dot)
        ? current.filter((value) => value !== dot)
        : [...current, dot].sort((a, b) => a - b),
    );
  }

  function insertCell() {
    if (!dotSet.length) return;
    setInput((current) => current + preview);
    setDotSet([]);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">{toText ? "Braille" : "Text"}</span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => {
              setInput(SAMPLE);
              setMode("to-braille");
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
            onClick={() => downloadText(output, "braille.txt")}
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
        placeholder={toText ? "Paste braille here." : "Type text to translate."}
        aria-label="Braille converter input"
        spellCheck={false}
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Translation mode" value={mode} onChange={setMode} options={MODES} />
        <Stats
          items={[
            { label: "characters", value: input.length.toLocaleString() },
            { label: "cells", value: cells.toLocaleString() },
            { label: "words", value: words.toLocaleString() },
          ]}
        />
      </div>

      <div className="mt-5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="label">{toText ? "Text result" : "Braille result"}</span>
        </div>
        <div
          className="mt-2 min-h-24 whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-4 font-mono text-lg leading-relaxed text-ink"
          aria-live="polite"
        >
          {output || <span className="text-sm text-muted">The result appears here.</span>}
        </div>
      </div>

      {showKeyboard ? (
        <div className="mt-5 rounded-xl border border-line bg-bg p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="label">Braille keyboard</span>
            <span className="text-[11px] text-muted">select dots, then insert a cell</span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Braille dots">
              {[1, 4, 2, 5, 3, 6].map((dot) => (
                <button
                  key={dot}
                  type="button"
                  className={
                    dotSet.includes(dot)
                      ? "btn btn-primary h-9 w-9 p-0 text-xs"
                      : "btn h-9 w-9 p-0 text-xs"
                  }
                  aria-label={`Dot ${dot}`}
                  aria-pressed={dotSet.includes(dot)}
                  onClick={() => toggleDot(dot)}
                >
                  {dot}
                </button>
              ))}
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-line bg-panel font-mono text-3xl text-ink">
              {preview}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-primary"
                onClick={insertCell}
                disabled={!dotSet.length}
              >
                Insert cell
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setInput((current) => current + " ")}
              >
                Space
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setInput((current) => [...current].slice(0, -1).join(""))}
                disabled={!input}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}

    </div>
  );
}
