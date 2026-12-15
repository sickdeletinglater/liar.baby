"use client";

import { useState } from "react";
import { Check, CopyButton, Field, Note, Stats } from "@/components/ui";
import { CURRENCY_OPTIONS, money, type Currency } from "@/lib/calc/finance";

const PRESETS = [0, 10, 12.5, 15, 18, 20];

function num(value: string): number {
  const parsed = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function TipCalc() {
  const [bill, setBill] = useState("80");
  const [percent, setPercent] = useState("15");
  const [people, setPeople] = useState("2");
  const [roundUp, setRoundUp] = useState(false);
  const [currency, setCurrency] = useState<Currency>("GBP");

  const billValue = Math.max(0, num(bill));
  const percentValue = Math.max(0, num(percent));
  const count = Math.max(1, Math.min(50, Math.floor(num(people)) || 1));

  const tip = (billValue * percentValue) / 100;
  const total = billValue + tip;
  const share = total / count;
  const paidShare = roundUp ? Math.ceil(share) : share;
  const collected = paidShare * count;
  const extra = collected - total;

  const summary = [
    `Bill: ${money(billValue, currency)}`,
    `Tip at ${percentValue}%: ${money(tip, currency)}`,
    `Total: ${money(total, currency)}`,
    `${count} ${count === 1 ? "person" : "people"} at ${money(paidShare, currency)} each`,
  ].join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Bill">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={bill}
            onChange={(event) => setBill(event.target.value)}
            aria-label="Bill amount"
          />
        </Field>
        <Field label="Tip" hint="%">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={percent}
            onChange={(event) => setPercent(event.target.value)}
            aria-label="Tip percent"
          />
        </Field>
        <Field label="People">
          <input
            type="number"
            min={1}
            max={50}
            className="field font-mono text-sm"
            value={people}
            onChange={(event) => setPeople(event.target.value)}
            aria-label="Number of people"
          />
        </Field>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            className="btn px-2.5 py-1 font-mono text-[11px]"
            aria-pressed={Number(percent) === preset}
            onClick={() => setPercent(String(preset))}
          >
            {preset}%
          </button>
        ))}
        <span className="ml-auto">
          <Check label="Round each share up" checked={roundUp} onChange={setRoundUp} />
        </span>
      </div>

      <div className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-[1fr_auto]">
        <div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Bill", value: money(billValue, currency) },
              { label: `Tip ${percentValue}%`, value: money(tip, currency) },
              { label: "Total", value: money(total, currency) },
              { label: "Each pays", value: money(paidShare, currency) },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-line bg-bg px-3 py-2">
                <p className="text-[11px] text-muted">{item.label}</p>
                <p className="mt-0.5 font-mono text-sm text-ink">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-3">
            <Stats
              items={[
                { label: "people", value: String(count) },
                { label: "collected", value: money(collected, currency) },
                { label: "rounding", value: money(extra, currency) },
              ]}
            />
          </div>
        </div>
        <CopyButton value={summary} label="Copy summary" className="self-end" />
      </div>

      {count > 1 ? (
        <div className="mt-4 rounded-xl border border-line">
          <div className="grid grid-cols-[1fr_auto] border-b border-line px-3 py-2 text-[11px] uppercase tracking-wide text-muted">
            <span>Person</span>
            <span>Pays</span>
          </div>
          {Array.from({ length: Math.min(count, 12) }, (_, index) => (
            <div
              key={index}
              className="grid grid-cols-[1fr_auto] border-b border-line/50 px-3 py-1.5 text-[13px] text-ink last:border-0"
            >
              <span className="text-muted">Person {index + 1}</span>
              <span className="font-mono">{money(paidShare, currency)}</span>
            </div>
          ))}
          {count > 12 ? (
            <p className="px-3 py-2 text-[11px] text-muted">
              The other {count - 12} pay the same amount.
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div>
          <span className="label">Currency</span>
          <div className="mt-1.5">
            <select
              className="field w-28 py-1.5 text-sm"
              value={currency}
              onChange={(event) => setCurrency(event.target.value as Currency)}
              aria-label="Currency"
            >
              {CURRENCY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        {roundUp && extra > 0 ? (
          <p className="text-[12px] text-muted">
            Rounding adds {money(extra, currency)} to the total.
          </p>
        ) : null}
      </div>

      {billValue === 0 ? (
        <div className="mt-3">
          <Note>Type the bill amount to see the tip and the split.</Note>
        </div>
      ) : null}
    </div>
  );
}
