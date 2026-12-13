"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Stats } from "@/components/ui";
import { bicReport, ibanReport } from "@/lib/dev/iban";

const SAMPLE = "DE89 3704 0044 0532 0130 00";

export default function IbanChecker() {
  const [iban, setIban] = useState("");
  const [bic, setBic] = useState("");

  const report = useMemo(() => ibanReport(iban), [iban]);
  const bank = useMemo(() => bicReport(bic), [bic]);

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[1fr_290px]">
        <div className="space-y-4">
          <Field label="IBAN" hint="Spaces and dashes are ignored">
            <input
              className="field font-mono text-sm uppercase"
              value={iban}
              onChange={(event) => setIban(event.target.value)}
              placeholder="DE89 3704 0044 0532 0130 00"
              spellCheck={false}
              autoComplete="off"
            />
          </Field>

          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn" onClick={() => setIban(SAMPLE)}>
              Sample
            </button>
            <button type="button" className="btn" onClick={() => setIban("")}>
              Clear
            </button>
            {report ? <CopyButton value={report.print} label="Copy" /> : null}
          </div>

          {report ? (
            <div
              className={`rounded-xl border p-4 ${
                report.valid
                  ? "border-emerald-400/25 bg-emerald-400/[0.06]"
                  : "border-red-400/25 bg-red-400/[0.05]"
              }`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-ink">
                  {report.valid ? "Valid IBAN" : "Invalid IBAN"}
                </span>
                <span className="font-mono text-[10px] text-muted">
                  {report.countryName} · {report.country || "—"}
                </span>
              </div>
              <p className="break-all font-mono text-sm text-ink">{report.print}</p>
              {!report.valid ? (
                <ul className="mt-3 space-y-1 text-xs leading-relaxed text-red-300">
                  {report.errors.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : (
            <p className="rounded-xl border border-line bg-bg/40 p-4 text-sm text-muted">
              Type an IBAN to check it.
            </p>
          )}

          <Field label="BIC" hint="Optional">
            <input
              className="field font-mono text-sm uppercase"
              value={bic}
              onChange={(event) => setBic(event.target.value)}
              placeholder="COBADEFFXXX"
              spellCheck={false}
              autoComplete="off"
            />
          </Field>

          {bank ? (
            <div
              className={`rounded-xl border p-4 ${
                bank.valid
                  ? "border-line bg-bg/45"
                  : "border-red-400/25 bg-red-400/[0.05]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="label">BIC</span>
                <span className="font-mono text-[10px] text-muted">{bank.countryName}</span>
              </div>
              <p className="mt-1 break-all font-mono text-sm text-ink">{bank.bic}</p>
              {!bank.valid ? (
                <ul className="mt-2 space-y-1 text-xs text-red-300">
                  {bank.errors.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-muted">
                  {bank.location} · branch {bank.branch}
                </p>
              )}
            </div>
          ) : null}
        </div>

        <div className="space-y-4">
          <Stats
            items={
              report
                ? [
                    { label: "country", value: `${report.country} · ${report.countryName}` },
                    { label: "length", value: report.expectedLength ? `${report.length}/${report.expectedLength}` : String(report.length) },
                    { label: "check", value: report.check || "—" },
                    { label: "sepa", value: report.sepa ? "yes" : "no" },
                  ]
                : [{ label: "status", value: "waiting" }]
            }
          />

          {report?.expectedCheck && report.check !== report.expectedCheck ? (
            <p className="rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-3 text-xs leading-relaxed text-amber-200">
              The check digits for this account are {report.expectedCheck}.
            </p>
          ) : null}

        </div>
      </div>
    </div>
  );
}
