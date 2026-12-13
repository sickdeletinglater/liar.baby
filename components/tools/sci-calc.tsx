"use client";

import { useState } from "react";
import { evaluate } from "mathjs";
import { CopyButton, Note, Segmented, Stats } from "@/components/ui";
import { formatNumber, normalizeExpression } from "@/lib/calc/core";

type Angle = "deg" | "rad";

type Key = {
  label: string;
  insert?: string;
  action?: "equals" | "clear" | "back" | "sign";
  span?: number;
  primary?: boolean;
};

const keypad: Key[][] = [
  [
    { label: "sin", insert: "sin(" },
    { label: "cos", insert: "cos(" },
    { label: "tan", insert: "tan(" },
    { label: "log", insert: "log10(" },
    { label: "ln", insert: "log(" },
  ],
  [
    { label: "√", insert: "sqrt(" },
    { label: "x²", insert: "^2" },
    { label: "1/x", insert: "1/(" },
    { label: "!", insert: "!" },
    { label: "π", insert: "pi" },
  ],
  [
    { label: "7", insert: "7" },
    { label: "8", insert: "8" },
    { label: "9", insert: "9" },
    { label: "÷", insert: "/" },
    { label: "⌫", action: "back" },
  ],
  [
    { label: "4", insert: "4" },
    { label: "5", insert: "5" },
    { label: "6", insert: "6" },
    { label: "×", insert: "*" },
    { label: "(", insert: "(" },
  ],
  [
    { label: "1", insert: "1" },
    { label: "2", insert: "2" },
    { label: "3", insert: "3" },
    { label: "−", insert: "-" },
    { label: ")", insert: ")" },
  ],
  [
    { label: "0", insert: "0" },
    { label: ".", insert: "." },
    { label: "±", action: "sign" },
    { label: "+", insert: "+" },
    { label: "=", action: "equals", primary: true },
  ],
  [
    { label: "C", action: "clear", span: 2 },
    { label: "e", insert: "e" },
    { label: "Ans", insert: "Ans" },
    { label: "%", insert: "%" },
  ],
];

function spanClass(span?: number): string {
  if (span === 2) return "col-span-2";
  if (span === 3) return "col-span-3";
  return "";
}

export default function SciCalc() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("");
  const [angle, setAngle] = useState<Angle>("deg");
  const [history, setHistory] = useState<{ expression: string; result: string }[]>([]);
  const [last, setLast] = useState(0);
  const [error, setError] = useState("");

  function compute() {
    if (!expression.trim()) return;
    setError("");
    try {
      const scope: Record<string, number | ((value: number) => number)> = { Ans: last };
      if (angle === "deg") {
        scope.sin = (value: number) => Math.sin((value * Math.PI) / 180);
        scope.cos = (value: number) => Math.cos((value * Math.PI) / 180);
        scope.tan = (value: number) => Math.tan((value * Math.PI) / 180);
        scope.asin = (value: number) => (Math.asin(value) * 180) / Math.PI;
        scope.acos = (value: number) => (Math.acos(value) * 180) / Math.PI;
        scope.atan = (value: number) => (Math.atan(value) * 180) / Math.PI;
      }
      const value: unknown = evaluate(normalizeExpression(expression), scope);
      if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new Error("The result is not a finite number.");
      }
      const output = formatNumber(value, 12);
      setResult(output);
      setLast(value);
      setHistory((current) => [{ expression, result: output }, ...current].slice(0, 8));
    } catch (cause) {
      setResult("");
      setError(cause instanceof Error ? cause.message : "This expression is not valid.");
    }
  }

  function press(key: Key) {
    if (key.action === "equals") {
      compute();
      return;
    }
    if (key.action === "clear") {
      setExpression("");
      setResult("");
      setError("");
      return;
    }
    if (key.action === "back") {
      setExpression((current) => current.slice(0, -1));
      return;
    }
    if (key.action === "sign") {
      setExpression((current) => (current ? `-(${current})` : "-"));
      return;
    }
    if (key.insert) {
      setExpression((current) => current + key.insert);
      setResult("");
      setError("");
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="rounded-xl border border-line bg-bg p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="label">Expression</span>
          <Segmented
            label="Angle unit"
            value={angle}
            onChange={setAngle}
            options={[
              { value: "deg", label: "DEG" },
              { value: "rad", label: "RAD" },
            ]}
          />
        </div>
        <input
          className="mt-3 w-full bg-transparent text-right font-mono text-2xl text-ink outline-none"
          value={expression}
          onChange={(event) => {
            setExpression(event.target.value);
            setResult("");
            setError("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              compute();
            }
          }}
          placeholder="0"
          aria-label="Calculator expression"
          spellCheck={false}
          inputMode="text"
        />
        <div className="mt-1 flex min-h-6 items-center justify-end gap-2 font-mono text-sm text-muted">
          {error ? <span className="text-red-300">Error</span> : result ? `= ${result}` : "—"}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-1.5">
        {keypad.flat().map((key, index) => (
          <button
            key={`${key.label}-${index}`}
            type="button"
            className={`btn h-10 px-1 text-xs ${spanClass(key.span)} ${key.primary ? "btn-primary" : ""}`}
            onClick={() => press(key)}
            aria-label={key.label === "⌫" ? "Backspace" : key.label}
          >
            {key.label}
          </button>
        ))}
      </div>

      {error ? (
        <div className="mt-3">
          <Note>{error}</Note>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "angle", value: angle.toUpperCase() },
            { label: "Ans", value: formatNumber(last, 8) },
            { label: "history", value: String(history.length) },
          ]}
        />
        <CopyButton value={result} label="Copy result" />
      </div>

      {history.length ? (
        <div className="mt-4 border-t border-line pt-4">
          <span className="label">History</span>
          <ul className="mt-2 space-y-1">
            {history.map((item, index) => (
              <li key={`${item.expression}-${index}`}>
                <button
                  type="button"
                  className="flex w-full items-baseline justify-between gap-3 rounded-lg px-2 py-1.5 text-left font-mono text-xs text-muted transition-colors hover:bg-accent/[0.06] hover:text-ink"
                  onClick={() => {
                    setExpression(item.expression);
                    setResult(item.result);
                  }}
                >
                  <span className="truncate">{item.expression}</span>
                  <span className="shrink-0 text-ink/80">= {item.result}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

    </div>
  );
}
