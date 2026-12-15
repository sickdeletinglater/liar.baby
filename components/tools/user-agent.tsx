"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";
import { AGENT_EXAMPLES, parseAgent } from "@/lib/dev/user-agent";

export default function UserAgent() {
  const [agent, setAgent] = useState("");

  useEffect(() => {
    setAgent(navigator.userAgent);
  }, []);

  const parsed = useMemo(() => parseAgent(agent), [agent]);

  const rows = [
    { label: "Browser", value: parsed.browser },
    { label: "Version", value: parsed.version || "—" },
    { label: "Engine", value: parsed.engine },
    { label: "Operating system", value: parsed.os },
    { label: "Device", value: parsed.device },
    { label: "Mobile", value: parsed.mobile },
  ];

  return (
    <div className="card p-5 sm:p-6">
      <Field label="User agent string" hint={`${agent.length} characters`}>
        <textarea
          className="field h-24 resize-y font-mono text-xs leading-relaxed"
          value={agent}
          onChange={(event) => setAgent(event.target.value)}
          placeholder="Mozilla/5.0 ..."
          spellCheck={false}
        />
      </Field>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <button type="button" className="btn px-2.5 py-1 text-[11px]" onClick={() => setAgent(navigator.userAgent)}>
          This browser
        </button>
        {AGENT_EXAMPLES.map((example) => (
          <button
            key={example.label}
            type="button"
            className="btn px-2.5 py-1 text-[11px]"
            onClick={() => setAgent(example.value)}
          >
            {example.label}
          </button>
        ))}
      </div>

      <div className="mt-5 divide-y divide-line rounded-lg border border-line">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-3 px-3 py-2.5">
            <span className="w-40 shrink-0 text-[11px] text-muted">{row.label}</span>
            <span className="min-w-0 flex-1 break-words font-mono text-xs text-ink/90">{row.value}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "browser", value: parsed.browser },
            { label: "platform", value: parsed.os },
          ]}
        />
        <CopyButton value={agent} label="Copy string" />
      </div>

      <div className="mt-4">
        <Note>
          A user agent string is self-reported. A browser extension, a headless browser or a script
          can send any text, so use it for hints and not for security checks. Newer browsers also
          reduce the detail they send.
        </Note>
      </div>
    </div>
  );
}
