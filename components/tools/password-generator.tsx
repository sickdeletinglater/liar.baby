"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Slider, Stats } from "@/components/ui";
import { downloadText } from "@/lib/utils";

const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/",
};

const AMBIGUOUS = "O0oIl1|`'\"{}[]()/\\";

type SetKey = keyof typeof SETS;

function randomInt(max: number): number {
  if (max <= 0) return 0;
  const buffer = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / max) * max;
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % max;
}

function shuffle(chars: string[]): string[] {
  for (let index = chars.length - 1; index > 0; index -= 1) {
    const swap = randomInt(index + 1);
    [chars[index], chars[swap]] = [chars[swap], chars[index]];
  }
  return chars;
}

export default function PasswordGenerator() {
  const [length, setLength] = useState(20);
  const [flags, setFlags] = useState<Record<SetKey, boolean>>({
    lower: true,
    upper: true,
    digits: true,
    symbols: true,
  });
  const [exclude, setExclude] = useState(false);
  const [count, setCount] = useState(1);
  const [seed, setSeed] = useState(0);

  const pools = useMemo(
    () =>
      (Object.keys(SETS) as SetKey[])
        .filter((key) => flags[key])
        .map((key) =>
          exclude
            ? SETS[key].split("").filter((char) => !AMBIGUOUS.includes(char)).join("")
            : SETS[key],
        )
        .filter(Boolean),
    [flags, exclude],
  );

  const passwords = useMemo(() => {
    if (!pools.length) return [];
    const pool = pools.join("");
    return Array.from({ length: Math.min(10, Math.max(1, count || 1)) }, () => {
      const chars = pools
        .slice(0, length)
        .map((group) => group[randomInt(group.length)]);
      while (chars.length < length) chars.push(pool[randomInt(pool.length)]);
      return shuffle(chars).join("");
    });
  }, [pools, length, count, seed]);

  const bits = pools.length ? Math.round(length * Math.log2(pools.join("").length)) : 0;
  const strength = bits >= 128 ? "very strong" : bits >= 90 ? "strong" : bits >= 60 ? "fair" : "weak";
  const text = passwords.join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <div className="space-y-2">
        {passwords.length ? (
          passwords.map((password, index) => (
            <div
              key={`${password}-${index}`}
              className="flex items-center gap-3 rounded-lg border border-line bg-bg px-3 py-3"
            >
              <code className="min-w-0 flex-1 break-all font-mono text-base leading-relaxed text-ink">
                {password}
              </code>
              <CopyButton value={password} className="shrink-0 px-2 py-1 text-[11px]" />
            </div>
          ))
        ) : (
          <p className="rounded-lg border border-line bg-bg px-3 py-6 text-center text-sm text-muted">
            Select at least one character set.
          </p>
        )}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-5">
          <Slider
            label="Length"
            value={length}
            min={8}
            max={64}
            onChange={setLength}
            display={`${length} chars`}
          />
          <div className="grid grid-cols-2 gap-3">
            <Check
              label="Lower case"
              checked={flags.lower}
              onChange={(value) => setFlags((current) => ({ ...current, lower: value }))}
            />
            <Check
              label="Upper case"
              checked={flags.upper}
              onChange={(value) => setFlags((current) => ({ ...current, upper: value }))}
            />
            <Check
              label="Numbers"
              checked={flags.digits}
              onChange={(value) => setFlags((current) => ({ ...current, digits: value }))}
            />
            <Check
              label="Symbols"
              checked={flags.symbols}
              onChange={(value) => setFlags((current) => ({ ...current, symbols: value }))}
            />
            <Check label="Exclude O 0 I l 1" checked={exclude} onChange={setExclude} />
          </div>
          <div className="flex items-end gap-3">
            <Field label="How many" className="w-24">
              <input
                type="number"
                className="field"
                min={1}
                max={10}
                value={count}
                onChange={(event) => setCount(Number(event.target.value))}
              />
            </Field>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setSeed((value) => value + 1)}
            >
              Generate
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-baseline justify-between">
              <span className="label">Strength</span>
              <span className="font-mono text-[11px] text-accent">
                {strength}
              </span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${Math.min(100, (bits / 128) * 100)}%` }}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <CopyButton value={text} label="Copy all" />
            <button
              type="button"
              className="btn"
              onClick={() => downloadText(text, "passwords.txt")}
              disabled={!text}
            >
              Download
            </button>
          </div>
          <Stats items={[{ label: "count", value: String(passwords.length) }]} />
        </div>
      </div>
    </div>
  );
}
