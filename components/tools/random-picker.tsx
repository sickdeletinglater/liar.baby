"use client";

import { useState } from "react";
import { Check, CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import { pickItems, pickNumbers, randomBetween } from "@/lib/text/random";

type Mode = "names" | "dice" | "numbers";

const MODES: { value: Mode; label: string }[] = [
  { value: "names", label: "Names" },
  { value: "dice", label: "Dice" },
  { value: "numbers", label: "Numbers" },
];

const SAMPLE = "Ada\nGrace\nLinus\nMargaret\nAlan\nBarbara\nDennis\nRadia";

export default function RandomPicker() {
  const [mode, setMode] = useState<Mode>("names");

  const [list, setList] = useState(SAMPLE);
  const [nameCount, setNameCount] = useState(1);
  const [nameUnique, setNameUnique] = useState(true);

  const [sides, setSides] = useState(6);
  const [diceCount, setDiceCount] = useState(2);

  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [numberCount, setNumberCount] = useState(1);
  const [numberUnique, setNumberUnique] = useState(true);

  const [results, setResults] = useState<string[]>([]);
  const [recent, setRecent] = useState<{ mode: string; text: string }[]>([]);
  const [error, setError] = useState("");

  function remember(text: string) {
    setRecent((current) => [{ mode, text }, ...current].slice(0, 6));
  }

  function pickNames() {
    const names = list
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (!names.length) {
      setError("Add at least one name, one per line.");
      return;
    }
    const chosen = pickItems(names, Math.max(1, nameCount), nameUnique);
    setError("");
    setResults(chosen);
    remember(chosen.join(", "));
  }

  function rollDice() {
    const total = diceCount;
    const rolls = Array.from({ length: total }, () => randomBetween(1, Math.max(2, sides)));
    const sum = rolls.reduce((a, b) => a + b, 0);
    setError("");
    setResults(rolls.map(String));
    remember(`${rolls.join(" + ")} = ${sum}`);
  }

  function pickNumbersNow() {
    const count = Math.max(1, numberCount);
    const low = Math.min(min, max);
    const high = Math.max(min, max);
    if (numberUnique && count > high - low + 1) {
      setError("The range is too small for that many unique numbers.");
      return;
    }
    const chosen = pickNumbers(low, high, count, numberUnique);
    setError("");
    setResults(chosen.map(String));
    remember(chosen.join(", "));
  }

  const diceTotal = mode === "dice" ? results.reduce((sum, item) => sum + Number(item), 0) : 0;
  const joined = results.join(", ");

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Mode" value={mode} onChange={setMode} options={MODES} />
        <span className="text-[11px] text-muted">fair random from your browser</span>
      </div>

      {mode === "names" ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_200px]">
          <Field label="Names" hint="one per line">
            <textarea
              className="field min-h-44 resize-y font-mono text-xs leading-relaxed"
              value={list}
              onChange={(event) => setList(event.target.value)}
              placeholder={SAMPLE}
              aria-label="Names to pick from"
            />
          </Field>
          <div className="space-y-4">
            <Field label="How many" hint="1 to 50">
              <input
                type="number"
                className="field font-mono text-sm"
                min={1}
                max={50}
                value={nameCount}
                onChange={(event) => setNameCount(Number(event.target.value) || 1)}
              />
            </Field>
            <Check label="No repeats" checked={nameUnique} onChange={setNameUnique} />
            <button type="button" className="btn w-full py-2 text-sm" onClick={pickNames}>
              Pick {nameCount === 1 ? "a name" : "names"}
            </button>
          </div>
        </div>
      ) : null}

      {mode === "dice" ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-[160px_160px_1fr]">
          <Field label="Sides" hint="2 to 100">
            <input
              type="number"
              className="field font-mono text-sm"
              min={2}
              max={100}
              value={sides}
              onChange={(event) => setSides(Number(event.target.value) || 6)}
            />
          </Field>
          <Field label="Dice" hint="1 to 20">
            <input
              type="number"
              className="field font-mono text-sm"
              min={1}
              max={20}
              value={diceCount}
              onChange={(event) => setDiceCount(Number(event.target.value) || 1)}
            />
          </Field>
          <div className="flex items-end">
            <button type="button" className="btn w-full py-2 text-sm" onClick={rollDice}>
              Roll
            </button>
          </div>
        </div>
      ) : null}

      {mode === "numbers" ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
          <Field label="Min">
            <input
              type="number"
              className="field font-mono text-sm"
              value={min}
              onChange={(event) => setMin(Number(event.target.value) || 0)}
            />
          </Field>
          <Field label="Max">
            <input
              type="number"
              className="field font-mono text-sm"
              value={max}
              onChange={(event) => setMax(Number(event.target.value) || 0)}
            />
          </Field>
          <Field label="How many" hint="1 to 100">
            <input
              type="number"
              className="field font-mono text-sm"
              min={1}
              max={100}
              value={numberCount}
              onChange={(event) => setNumberCount(Number(event.target.value) || 1)}
            />
          </Field>
          <div className="flex items-end gap-3">
            <Check label="Unique" checked={numberUnique} onChange={setNumberUnique} />
            <button type="button" className="btn px-3 py-2 text-sm" onClick={pickNumbersNow}>
              Pick
            </button>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      <div className="mt-5 rounded-xl border border-line bg-bg p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {results.length ? (
              <div className="flex flex-wrap items-center gap-2">
                {results.map((item, index) => (
                  <span
                    key={`${item}-${index}`}
                    className={`rounded-lg border border-line px-3 py-1 font-mono text-ink ${
                      mode === "dice" ? "text-lg" : "text-sm"
                    }`}
                  >
                    {item}
                  </span>
                ))}
                {mode === "dice" && results.length > 1 ? (
                  <span className="ml-1 font-mono text-sm text-muted">= {diceTotal}</span>
                ) : null}
              </div>
            ) : (
              <p className="text-sm text-muted">The result appears here.</p>
            )}
          </div>
          <CopyButton value={joined} label="Copy" className="shrink-0 px-2 py-1 text-[11px]" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "mode", value: mode },
            { label: "results", value: String(results.length) },
            mode === "names"
              ? { label: "pool", value: String(list.split("\n").filter((line) => line.trim()).length) }
              : { label: "source", value: "crypto.getRandomValues" },
          ]}
        />
      </div>

      {recent.length ? (
        <div className="mt-5 border-t border-line pt-4">
          <div className="flex items-center justify-between gap-3">
            <span className="label">Recent</span>
            <button
              type="button"
              className="text-[11px] text-muted transition-colors hover:text-ink"
              onClick={() => setRecent([])}
            >
              Clear
            </button>
          </div>
          <ul className="mt-2 space-y-1 font-mono text-[11px] text-muted">
            {recent.map((item, index) => (
              <li key={`${item.mode}-${index}`} className="truncate">
                <span className="text-ink/50">{item.mode}</span> {item.text}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="mt-4 text-[11px] leading-relaxed text-muted">
        Each pick comes from the browser's secure random generator and is taken without bias, so
        every name, side and number in the range has the same chance.
      </p>
    </div>
  );
}
