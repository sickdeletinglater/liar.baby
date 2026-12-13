"use client";

import { useState } from "react";
import { Field, Segmented, Stats } from "@/components/ui";
import { findRhymes, type RhymeMode } from "@/lib/text/rhymes";

export default function RhymeFinder() {
  const [word, setWord] = useState("light");
  const [mode, setMode] = useState<RhymeMode>("perfect");
  const rhymes = findRhymes(word, mode);

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Field label="Word">
          <input
            className="field text-lg"
            value={word}
            onChange={(event) => setWord(event.target.value)}
            aria-label="Word"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="Type a word"
          />
        </Field>
        <Segmented
          label="Rhyme type"
          value={mode}
          onChange={setMode}
          options={[
            { value: "perfect", label: "Perfect" },
            { value: "near", label: "Near" },
          ]}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Stats items={[{ label: "matches", value: String(rhymes.length) }]} />
      </div>

      <div className="mt-5 min-h-24">
        {rhymes.length ? (
          <div className="flex flex-wrap gap-2">
            {rhymes.map((entry) => (
              <button
                key={entry}
                type="button"
                onClick={() => setWord(entry)}
                className="rounded-lg border border-line bg-panel-2 px-3 py-1.5 text-sm text-ink/90 transition-colors hover:border-accent/40 hover:text-ink"
              >
                {entry}
              </button>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-line bg-bg px-4 py-6 text-center text-sm text-muted">
            No rhymes found. Try a shorter word or near rhymes.
          </p>
        )}
      </div>

    </div>
  );
}
