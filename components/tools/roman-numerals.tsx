"use client";

import { useMemo, useState } from "react";
import { CopyButton, Note, Segmented, Stats } from "@/components/ui";
import { numberToRoman, romanSteps, romanToNumber, whyInvalid } from "@/lib/nerd/roman";

type Mode = "number" | "roman";

const MODES: { value: Mode; label: string }[] = [
  { value: "number", label: "Number → Roman" },
  { value: "roman", label: "Roman → Number" },
];

export default function RomanNumerals() {
  const [mode, setMode] = useState<Mode>("number");
  const [value, setValue] = useState("1987");

  const result = useMemo(() => {
    if (mode === "number") {
      const clean = value.trim();
      const empty = { output: "", error: "", steps: [] as ReturnType<typeof romanSteps> };
      if (!clean) return empty;
      if (!/^\d+$/.test(clean)) {
        return { ...empty, error: "Use whole digits only, from 1 to 3999." };
      }
      const parsed = Number.parseInt(clean, 10);
      try {
        return { output: numberToRoman(parsed), error: "", steps: romanSteps(parsed) };
      } catch (cause) {
        return {
          output: "",
          error: cause instanceof Error ? cause.message : "This number is outside 1 to 3999.",
          steps: empty.steps,
        };
      }
    }

    const read = romanToNumber(value);
    const reason = read.error && read.value === undefined ? whyInvalid(value) : undefined;
    const message = read.error ? (reason ? `${read.error} ${reason}` : read.error) : "";
    return {
      output: read.value === undefined ? "" : String(read.value),
      error: message,
      steps: read.value ? romanSteps(read.value) : [],
    };
  }, [mode, value]);

  function switchMode(next: Mode) {
    setMode(next);
    setValue(next === "number" ? "1987" : "MCMLXXXVII");
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Direction" value={mode} onChange={switchMode} options={MODES} />
        <button
          type="button"
          className="btn btn-ghost px-2 py-1 text-[11px]"
          onClick={() => setValue("")}
          disabled={!value}
        >
          Clear
        </button>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="label">{mode === "number" ? "Number" : "Roman numeral"}</span>
            <span className="text-[11px] text-muted">
              {mode === "number" ? "1 to 3999" : "I, V, X, L, C, D, M"}
            </span>
          </div>
          <input
            className="field font-mono text-base uppercase"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={mode === "number" ? "1987" : "MCMLXXXVII"}
            inputMode={mode === "number" ? "numeric" : "text"}
            aria-label={mode === "number" ? "Number to convert" : "Roman numeral to convert"}
            spellCheck={false}
            autoCapitalize="characters"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="label">Result</span>
            <CopyButton
              value={result.output}
              label="Copy"
              className="px-2 py-0.5 text-[11px]"
            />
          </div>
          <div className="flex min-h-[42px] items-center rounded-xl border border-line bg-bg px-3 font-mono text-lg text-ink">
            {result.output || <span className="text-sm text-muted">—</span>}
          </div>
        </div>
      </div>

      {result.error ? (
        <div className="mt-4">
          <Note>{result.error}</Note>
        </div>
      ) : null}

      <div className="mt-5">
        <Stats
          items={[
            { label: "input", value: value.trim() || "—" },
            { label: "steps", value: String(result.steps.length) },
            { label: "chars", value: String(result.output.length) },
          ]}
        />
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <span className="label">How it is built</span>
        {result.steps.length ? (
          <ol className="mt-2 space-y-1 font-mono text-xs text-muted">
            {result.steps.map((step, index) => (
              <li key={`${step.symbol}-${index}`} className="flex items-center gap-3">
                <span className="w-5 text-right text-ink/40">{index + 1}</span>
                <span className="w-10 text-ink">{step.symbol}</span>
                <span className="w-14 text-ink/80">−{step.value}</span>
                <span>= {step.left}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-xs text-muted">
            Each symbol takes its value from what is left, biggest first. A smaller symbol before a
            bigger one is subtracted, as in IV for 4.
          </p>
        )}
      </div>
    </div>
  );
}
