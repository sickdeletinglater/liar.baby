"use client";

import { useState } from "react";
import { CopyButton, Field, Segmented, Stats } from "@/components/ui";
import { CURRENCY_OPTIONS, money, type Currency } from "@/lib/calc/finance";

function num(value: string): number {
  const parsed = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function SalaryCalc() {
  const [amount, setAmount] = useState("35000");
  const [period, setPeriod] = useState<"year" | "hour">("year");
  const [hours, setHours] = useState("37.5");
  const [weeks, setWeeks] = useState("52");
  const [currency, setCurrency] = useState<Currency>("GBP");

  const perWeek = Math.max(0.1, num(hours));
  const perYearWeeks = Math.max(1, num(weeks));
  const value = Math.max(0, num(amount));

  const yearly = period === "year" ? value : value * perWeek * perYearWeeks;
  const hourly = yearly / (perWeek * perYearWeeks);
  const weekly = yearly / perYearWeeks;
  const monthly = yearly / 12;

  const summary = [
    `Hourly: ${money(hourly, currency)}`,
    `Weekly: ${money(weekly, currency)}`,
    `Monthly: ${money(monthly, currency)}`,
    `Yearly: ${money(yearly, currency)}`,
  ].join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Pay">
          <div className="flex gap-2">
            <input
              type="text"
              inputMode="decimal"
              className="field font-mono text-sm"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
            <select
              className="field w-auto shrink-0"
              value={period}
              onChange={(event) => setPeriod(event.target.value as "year" | "hour")}
              aria-label="Pay period"
            >
              <option value="year">per year</option>
              <option value="hour">per hour</option>
            </select>
          </div>
        </Field>
        <Field label="Hours per week">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={hours}
            onChange={(event) => setHours(event.target.value)}
          />
        </Field>
        <Field label="Weeks per year">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={weeks}
            onChange={(event) => setWeeks(event.target.value)}
          />
        </Field>
        <div className="flex items-end pb-1">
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
            { label: "hourly", value: money(hourly, currency) },
            { label: "weekly", value: money(weekly, currency) },
            { label: "monthly", value: money(monthly, currency) },
            { label: "yearly", value: money(yearly, currency) },
          ]}
        />
        <CopyButton value={summary} label="Copy summary" />
      </div>
    </div>
  );
}
