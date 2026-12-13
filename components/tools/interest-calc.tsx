"use client";

import { useState } from "react";
import { CopyButton, Field, Segmented, Stats } from "@/components/ui";
import {
  CURRENCY_OPTIONS,
  compoundGrowth,
  money,
  type Currency,
} from "@/lib/calc/finance";

function num(value: string): number {
  const parsed = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

const FREQUENCIES = [
  { value: "1", label: "Yearly" },
  { value: "4", label: "Quarterly" },
  { value: "12", label: "Monthly" },
  { value: "365", label: "Daily" },
];

export default function InterestCalc() {
  const [principal, setPrincipal] = useState("10000");
  const [rate, setRate] = useState("5");
  const [years, setYears] = useState("10");
  const [perYear, setPerYear] = useState("12");
  const [deposit, setDeposit] = useState("0");
  const [currency, setCurrency] = useState<Currency>("GBP");

  const growth = compoundGrowth(
    Math.max(0, num(principal)),
    num(rate),
    Math.max(0, num(years)),
    Number(perYear),
    Math.max(0, num(deposit)),
  );

  const summary = [
    `Final balance: ${money(growth.final, currency)}`,
    `Contributed: ${money(growth.contributed, currency)}`,
    `Interest earned: ${money(growth.interest, currency)}`,
  ].join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Starting amount">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={principal}
            onChange={(event) => setPrincipal(event.target.value)}
          />
        </Field>
        <Field label="Annual rate" hint="%">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={rate}
            onChange={(event) => setRate(event.target.value)}
          />
        </Field>
        <Field label="Years">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={years}
            onChange={(event) => setYears(event.target.value)}
          />
        </Field>
        <Field label="Monthly deposit">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={deposit}
            onChange={(event) => setDeposit(event.target.value)}
          />
        </Field>
        <div className="space-y-2">
          <span className="label">Compounding</span>
          <select
            className="field"
            value={perYear}
            onChange={(event) => setPerYear(event.target.value)}
          >
            {FREQUENCIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <Segmented
            label="Currency"
            value={currency}
            onChange={setCurrency}
            options={CURRENCY_OPTIONS}
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <Stats
          items={[
            { label: "balance", value: money(growth.final, currency) },
            { label: "contributed", value: money(growth.contributed, currency) },
            { label: "interest", value: money(growth.interest, currency) },
          ]}
        />
        <CopyButton value={summary} label="Copy summary" />
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-xs">
          <thead className="text-muted">
            <tr>
              <th className="py-1.5 pr-3 font-medium">Year</th>
              <th className="py-1.5 pr-3 font-medium">Balance</th>
              <th className="py-1.5 pr-3 font-medium">Paid in</th>
              <th className="py-1.5 font-medium">Interest</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {growth.rows.map((row) => (
              <tr key={row.year} className="border-t border-line">
                <td className="py-1.5 pr-3 text-muted">{row.year}</td>
                <td className="py-1.5 pr-3">{money(row.balance, currency)}</td>
                <td className="py-1.5 pr-3">{money(row.contributed, currency)}</td>
                <td className="py-1.5">{money(row.interest, currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
