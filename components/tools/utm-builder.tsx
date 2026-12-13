"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note } from "@/components/ui";
import { buildUtmLink, type UtmParams } from "@/lib/dev/utm";

const EMPTY: UtmParams = { source: "", medium: "", campaign: "", term: "", content: "" };

const FIELDS: { key: keyof UtmParams; label: string; hint: string; placeholder: string }[] = [
  { key: "source", label: "Source", hint: "utm_source", placeholder: "newsletter" },
  { key: "medium", label: "Medium", hint: "utm_medium", placeholder: "email" },
  { key: "campaign", label: "Campaign", hint: "utm_campaign", placeholder: "spring_launch" },
  { key: "term", label: "Term", hint: "utm_term", placeholder: "running shoes" },
  { key: "content", label: "Content", hint: "utm_content", placeholder: "header_link" },
];

export default function UtmBuilder() {
  const [base, setBase] = useState("");
  const [params, setParams] = useState<UtmParams>(EMPTY);

  const result = useMemo(() => buildUtmLink(base, params), [base, params]);

  function set(key: keyof UtmParams, value: string) {
    setParams((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="card p-5 sm:p-6">
      <Field label="Base URL">
        <input
          className="field"
          value={base}
          onChange={(event) => setBase(event.target.value)}
          placeholder="https://example.com/lp"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
        />
      </Field>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <Field key={field.key} label={field.label} hint={field.hint}>
            <input
              className="field font-mono text-xs"
              value={params[field.key]}
              onChange={(event) => set(field.key, event.target.value)}
              placeholder={field.placeholder}
              autoComplete="off"
              spellCheck={false}
            />
          </Field>
        ))}
      </div>

      <div className="mt-5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="label">Final link</span>
          <CopyButton value={result.url} label="Copy" />
        </div>
        <textarea
          readOnly
          value={result.url}
          aria-label="Tagged link"
          placeholder="Add a base URL to build the link."
          className="field min-h-20 resize-y break-all font-mono text-xs leading-relaxed"
        />
      </div>

      {result.error ? (
        <div className="mt-3">
          <Note>{result.error}</Note>
        </div>
      ) : null}

      {result.warnings.length ? (
        <ul className="mt-3 space-y-1.5">
          {result.warnings.map((warning) => (
            <li key={warning} className="text-xs leading-relaxed text-muted">
              {warning}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
