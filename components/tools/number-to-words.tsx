"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Segmented } from "@/components/ui";
import { chequeWords, numberToWords } from "@/lib/text/words";

type Mode = "words" | "cheque";

const MODES: { value: Mode; label: string }[] = [
  { value: "words", label: "Words" },
  { value: "cheque", label: "Cheque" },
];

export default function NumberToWords() {
  const [value, setValue] = useState("1234.50");
  const [mode, setMode] = useState<Mode>("words");
  const [currency, setCurrency] = useState("dollars");

  const result = useMemo(
    () => (mode === "words" ? numberToWords(value) : chequeWords(value)),
    [value, mode],
  );

  const words = "words" in result ? result.words : "";
  const output = words ? (mode === "cheque" && currency.trim() ? `${words} ${currency.trim()}` : words) : "";

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Style" value={mode} onChange={setMode} options={MODES} />
        <span className="text-[11px] text-muted">
          {mode === "cheque" ? "Whole units and cents" : "Plain English words"}
        </span>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_180px]">
        <Field label="Number" hint="up to 15 digits">
          <input
            className="field font-mono text-base"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="1234.50"
            inputMode="decimal"
            aria-label="Number to write in words"
          />
        </Field>
        {mode === "cheque" ? (
          <Field label="Currency" hint="optional">
            <input
              className="field"
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
              placeholder="dollars"
              aria-label="Currency name"
            />
          </Field>
        ) : null}
      </div>

      {"error" in result ? (
        <div className="mt-4">
          <Note>{result.error}</Note>
        </div>
      ) : null}

      <div className="mt-5 rounded-xl border border-line bg-bg p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="min-w-0 flex-1 text-[15px] leading-relaxed text-ink">
            {output || <span className="text-muted">—</span>}
          </p>
          <CopyButton value={output} className="shrink-0 px-2 py-1 text-[11px]" />
        </div>
      </div>
    </div>
  );
}
