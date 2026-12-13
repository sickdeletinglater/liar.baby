"use client";

import { useState } from "react";
import { CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import {
  CURRENCY_OPTIONS,
  loanSchedule,
  money,
  type Currency,
} from "@/lib/calc/finance";

function num(value: string): number {
  const parsed = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function LoanCalc() {
  const [amount, setAmount] = useState("250000");
  const [rate, setRate] = useState("4.5");
  const [years, setYears] = useState("25");
  const [extra, setExtra] = useState("0");
  const [currency, setCurrency] = useState<Currency>("GBP");

  const principal = Math.max(0, num(amount));
  const months = Math.max(1, Math.round(num(years) * 12));
  const extraPayment = Math.max(0, num(extra));
  const schedule = loanSchedule(principal, num(rate), months, extraPayment);

  const summary = [
    `Payment: ${money(schedule.payment, currency)} a month`,
    extraPayment > 0 ? `Extra: ${money(extraPayment, currency)} a month` : "",
    `Total interest: ${money(schedule.totalInterest, currency)}`,
    `Total cost: ${money(schedule.totalPaid, currency)}`,
    schedule.months ? `Paid off in ${schedule.months} months` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Loan amount">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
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
        <Field label="Term" hint="years">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={years}
            onChange={(event) => setYears(event.target.value)}
          />
        </Field>
        <Field label="Extra monthly payment">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={extra}
            onChange={(event) => setExtra(event.target.value)}
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Currency"
          value={currency}
          onChange={setCurrency}
          options={CURRENCY_OPTIONS}
        />
        <CopyButton value={summary} label="Copy summary" />
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <Stats
          items={[
            { label: "monthly", value: money(schedule.payment + extraPayment, currency) },
            { label: "interest", value: money(schedule.totalInterest, currency) },
            { label: "total", value: money(schedule.totalPaid, currency) },
            {
              label: "paid off",
              value: schedule.months
                ? `${schedule.months} months`
                : "never",
            },
          ]}
        />
      </div>

      {principal > 0 && schedule.months === 0 ? (
        <div className="mt-4">
          <Note>The payment does not cover the monthly interest. Raise the term or add a larger payment.</Note>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-xs">
            <thead className="text-muted">
              <tr>
                <th className="py-1.5 pr-3 font-medium">Year</th>
                <th className="py-1.5 pr-3 font-medium">Principal</th>
                <th className="py-1.5 pr-3 font-medium">Interest</th>
                <th className="py-1.5 font-medium">Balance</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              {schedule.years.map((row) => (
                <tr key={row.year} className="border-t border-line">
                  <td className="py-1.5 pr-3 text-muted">{row.year}</td>
                  <td className="py-1.5 pr-3">{money(row.principal, currency)}</td>
                  <td className="py-1.5 pr-3">{money(row.interest, currency)}</td>
                  <td className="py-1.5">{money(row.balance, currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
