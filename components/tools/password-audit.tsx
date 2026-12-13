"use client";

import { useMemo, useState } from "react";
import { Field, Note, Stats } from "@/components/ui";
import { auditPassword } from "@/lib/dev/password";

const TONES = ["bg-red-500", "bg-red-400", "bg-amber-400", "bg-lime-400", "bg-emerald-500"];

export default function PasswordAudit() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);

  const report = useMemo(() => auditPassword(password), [password]);

  return (
    <div className="card p-5 sm:p-6">
      <Field label="Password" hint="checked in this tab only">
        <div className="flex gap-2">
          <input
            type={visible ? "text" : "password"}
            className="field font-mono"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Type or paste a password"
            autoComplete="off"
            spellCheck={false}
            aria-label="Password"
          />
          <button
            type="button"
            className="btn shrink-0 px-3 text-xs"
            onClick={() => setVisible((value) => !value)}
          >
            {visible ? "Hide" : "Show"}
          </button>
        </div>
      </Field>

      <div className="mt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="label">Strength</span>
          <span className="text-xs font-medium text-ink">{password ? report.verdict : "—"}</span>
        </div>
        <div className="mt-1.5 flex gap-1">
          {TONES.map((tone, index) => (
            <span
              key={tone}
              className={`h-1.5 flex-1 rounded-full ${password && index <= report.score ? tone : "bg-line"}`}
            />
          ))}
        </div>
      </div>

      <dl className="mt-4 grid gap-2 sm:grid-cols-4">
        {[
          { label: "length", value: String(report.length) },
          { label: "alphabet", value: String(report.alphabet) },
          { label: "entropy", value: `${report.entropy} bits` },
          { label: "guesses", value: password ? report.guesses : "—" },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-line bg-bg p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{item.label}</dt>
            <dd className="mt-1 text-sm text-ink">{item.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted">
        <span>lowercase {report.sets.lower ? "yes" : "no"}</span>
        <span>uppercase {report.sets.upper ? "yes" : "no"}</span>
        <span>digits {report.sets.digit ? "yes" : "no"}</span>
        <span>symbols {report.sets.symbol ? "yes" : "no"}</span>
      </div>

      {password && report.warnings.length ? (
        <ul className="mt-4 space-y-1.5">
          {report.warnings.map((warning) => (
            <li key={warning} className="text-xs leading-relaxed text-muted">
              • {warning}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-4">
        <Note>
          The password stays in this tab and is never sent anywhere. A longer passphrase beats a short
          password with many symbols.
        </Note>
      </div>
    </div>
  );
}
