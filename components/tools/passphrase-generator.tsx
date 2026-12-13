"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Slider, Stats } from "@/components/ui";
import { generatePassphrase, PASSPHRASE_WORD_COUNT } from "@/lib/dev/passphrase";

export default function PassphraseGenerator() {
  const [words, setWords] = useState(6);
  const [separator, setSeparator] = useState("-");
  const [capitalise, setCapitalise] = useState(false);
  const [number, setNumber] = useState(false);
  const [seed, setSeed] = useState(0);

  const result = useMemo(
    () => generatePassphrase({ words, separator, capitalise, number }),
    [words, separator, capitalise, number, seed],
  );

  return (
    <div className="card p-5 sm:p-6">
      <div className="rounded-xl border border-line bg-bg p-4">
        <div className="flex items-start gap-3">
          <code className="min-w-0 flex-1 break-words font-mono text-lg leading-relaxed text-ink">
            {result.phrase}
          </code>
          <CopyButton value={result.phrase} label="Copy" className="shrink-0" />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary" onClick={() => setSeed((value) => value + 1)}>
            Generate
          </button>
          <Stats
            items={[
              { label: "entropy", value: `${result.entropy.toFixed(1)} bits` },
              { label: "words", value: String(words) },
              { label: "list", value: String(PASSPHRASE_WORD_COUNT) },
            ]}
          />
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Slider
          label="Words"
          min={3}
          max={10}
          value={words}
          onChange={setWords}
          display={String(words)}
        />

        <Field label="Separator" hint="space, dash, dot">
          <input
            className="field font-mono"
            value={separator}
            maxLength={3}
            onChange={(event) => setSeparator(event.target.value)}
            aria-label="Separator"
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
        <Check label="Capitalise words" checked={capitalise} onChange={setCapitalise} />
        <Check label="Add a number" checked={number} onChange={setNumber} />
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Each word comes from a {PASSPHRASE_WORD_COUNT}-word list with a secure random source, so the
        entropy is words × {Math.log2(PASSPHRASE_WORD_COUNT).toFixed(2)} bits. Longer is better than
        fancier.
      </p>
    </div>
  );
}
