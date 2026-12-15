"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";
import { convertDomain } from "@/lib/dev/punycode";
import { downloadText } from "@/lib/utils";

const EXAMPLES = ["bücher.example", "münchen.de", "例え.テスト", "xn--mnchen-3ya.de", "liar.baby"];

export default function Punycode() {
  const [input, setInput] = useState("bücher.example");
  const result = useMemo(() => convertDomain(input), [input]);

  const rows = [
    { label: "Punycode (ASCII)", value: result.ascii },
    { label: "Unicode", value: result.unicode },
    { label: "URL", value: result.url },
  ];

  return (
    <div className="card p-5 sm:p-6">
      <Field label="Domain or hostname" hint="Unicode or xn-- form">
        <input
          className="field font-mono text-sm"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="bücher.example"
          spellCheck={false}
        />
      </Field>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            className="btn px-2.5 py-1 font-mono text-[11px]"
            onClick={() => setInput(example)}
          >
            {example}
          </button>
        ))}
      </div>

      {result.error ? (
        <div className="mt-4">
          <Note>{result.error}</Note>
        </div>
      ) : null}

      <div className="mt-5 divide-y divide-line rounded-lg border border-line">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
            <span className="w-40 shrink-0 text-[11px] text-muted">{row.label}</span>
            <code className="min-w-0 flex-1 break-all font-mono text-xs text-ink/90">
              {row.value || "—"}
            </code>
            <CopyButton value={row.value} label="Copy" className="btn-ghost px-2 py-1 text-[11px]" />
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "labels", value: String(result.ascii ? result.ascii.split(".").filter(Boolean).length : 0) },
            { label: "non-ASCII", value: /[^\x00-\x7f]/.test(input) ? "yes" : "no" },
          ]}
        />
        <button
          type="button"
          className="btn"
          disabled={!result.url}
          onClick={() => downloadText(`${result.ascii}\n${result.unicode}\n${result.url}\n`, "domain.txt")}
        >
          Download
        </button>
      </div>

      <div className="mt-4">
        <Note>
          Domain names are sent as ASCII, so a name with accents or another script is written with
          an xn-- label under the hood. The browser shows the Unicode form and turns it into the
          xn-- form when it makes a request.
        </Note>
      </div>
    </div>
  );
}
