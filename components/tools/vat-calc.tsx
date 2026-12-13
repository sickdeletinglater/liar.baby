"use client";

import { useState } from "react";
import { CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import { CURRENCY_OPTIONS, money, type Currency } from "@/lib/calc/finance";

function num(value: string): number {
  const parsed = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function VatCalc() {
  const [mode, setMode] = useState<"add" | "remove">("add");
  const [amount, setAmount] = useState("100");
  const [rate, setRate] = useState("20");
  const [currency, setCurrency] = useState<Currency>("GBP");

  const value = Math.max(0, num(amount));
  const percent = Math.max(0, num(rate));
  const factor = percent / 100;

  const net = mode === "add" ? value : value / (1 + factor);
  const vat = mode === "add" ? value * factor : value - net;
  const gross = net + vat;

  const summary = [
    `Net: ${money(net, currency)}`,
    `VAT at ${percent}%: ${money(vat, currency)}`,
    `Gross: ${money(gross, currency)}`,
  ].join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <Segmented
        label="VAT mode"
        value={mode}
        onChange={setMode}
        options={[
          { value: "add", label: "Add VAT" },
          { value: "remove", label: "Remove VAT" },
        ]}
      />

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Field label={mode === "add" ? "Amount before VAT" : "Amount with VAT"}>
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </Field>
        <Field label="VAT rate" hint="%">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={rate}
            onChange={(event) => setRate(event.target.value)}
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
            { label: "net", value: money(net, currency) },
            { label: "vat", value: money(vat, currency) },
            { label: "gross", value: money(gross, currency) },
          ]}
        />
        <CopyButton value={summary} label="Copy breakdown" />
      </div>

      {factor > 1 ? (
        <div className="mt-4">
          <Note>A rate above 100 percent is unusual. Check the rate before you use the result.</Note>
        </div>
      ) : null}
    </div>
  );
}
