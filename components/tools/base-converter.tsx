"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";
const COMMON_BASES = [2, 8, 10, 16, 36];
const BASE_OPTIONS = Array.from({ length: 35 }, (_, index) => index + 2);

const names: Record<number, string> = {
  2: "Binary",
  8: "Octal",
  10: "Decimal",
  16: "Hex",
  36: "Base 36",
};

function baseLabel(base: number): string {
  return names[base] ? `${names[base]} (${base})` : `Base ${base}`;
}

function parseInteger(text: string, base: number): bigint | undefined {
  const clean = text.trim().replace(/[\s_]/g, "");
  if (!clean) return undefined;
  const negative = clean.startsWith("-");
  const digits = negative ? clean.slice(1) : clean;
  if (!digits) throw new Error("Add digits after the minus sign.");
  let value = 0n;
  for (const character of digits.toLowerCase()) {
    const digit = DIGITS.indexOf(character);
    if (digit < 0 || digit >= base) {
      throw new Error(`"${character}" is not a digit in base ${base}.`);
    }
    value = value * BigInt(base) + BigInt(digit);
  }
  return negative ? -value : value;
}

function formatInteger(value: bigint, base: number): string {
  if (value === 0n) return "0";
  const negative = value < 0n;
  let current = negative ? -value : value;
  const divisor = BigInt(base);
  let output = "";
  while (current > 0n) {
    const digit = Number(current % divisor);
    output = DIGITS[digit] + output;
    current /= divisor;
  }
  return negative ? `-${output}` : output;
}

export default function BaseConverter() {
  const [base, setBase] = useState(10);
  const [text, setText] = useState("255");

  const parsed = useMemo(() => {
    try {
      return { value: parseInteger(text, base), error: "" };
    } catch (cause) {
      return {
        value: undefined,
        error: cause instanceof Error ? cause.message : "This value is not valid.",
      };
    }
  }, [text, base]);

  const outputBases = [...new Set([...COMMON_BASES, base])].sort((a, b) => a - b);
  const rows =
    parsed.value === undefined
      ? []
      : outputBases.map((item) => ({
          base: item,
          label: baseLabel(item),
          value: formatInteger(parsed.value as bigint, item),
        }));
  const all = rows.map((row) => `${row.label}: ${row.value}`).join("\n");
  const bits =
    parsed.value === undefined
      ? undefined
      : parsed.value === 0n
        ? 1
        : (parsed.value < 0n ? -parsed.value : parsed.value).toString(2).length;

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[150px_1fr]">
        <Field label="Input base" hint="2–36">
          <select
            className="field"
            value={base}
            onChange={(event) => setBase(Number(event.target.value))}
            aria-label="Input base"
          >
            {BASE_OPTIONS.map((item) => (
              <option key={item} value={item}>
                {baseLabel(item)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Value" hint={base === 16 ? "0–9 and a–f" : `base ${base} digits`}>
          <input
            className="field font-mono text-sm"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="255"
            aria-label="Value to convert"
            spellCheck={false}
            autoCapitalize="none"
          />
        </Field>
      </div>

      {parsed.error ? (
        <div className="mt-4">
          <Note>{parsed.error}</Note>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "decimal", value: parsed.value === undefined ? "—" : parsed.value.toString() },
            { label: "bits", value: bits === undefined ? "—" : String(bits) },
            { label: "input base", value: String(base) },
          ]}
        />
        <CopyButton value={all} label="Copy all" />
      </div>

      <div className="mt-5 space-y-2">
        {rows.length ? (
          rows.map((row) => (
            <div
              key={row.base}
              className="flex items-center gap-3 rounded-xl border border-line bg-bg p-3"
            >
              <span className="w-28 shrink-0 text-[11px] text-muted">{row.label}</span>
              <code className="min-w-0 flex-1 break-all font-mono text-sm text-ink">
                {row.value}
              </code>
              <CopyButton value={row.value} label="Copy" className="shrink-0 px-2 py-1 text-[11px]" />
            </div>
          ))
        ) : (
          <p className="rounded-xl border border-line bg-bg p-4 text-sm text-muted">
            Enter a whole number to see its values in other bases.
          </p>
        )}
      </div>

    </div>
  );
}
