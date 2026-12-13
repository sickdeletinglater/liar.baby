"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";

type Part = { key: string; name: string; value: string };

function parse(input: string): { url: URL | null; error: string } {
  const text = input.trim();
  if (!text) return { url: null, error: "" };
  if (text.startsWith("?") || text.startsWith("&")) {
    try {
      return { url: new URL(`https://example.com/${text}`), error: "" };
    } catch {
      return { url: null, error: "This query string could not be read." };
    }
  }
  try {
    return { url: new URL(text), error: "" };
  } catch {
    try {
      return { url: new URL(`https://${text}`), error: "" };
    } catch {
      return { url: null, error: "This is not a URL or a query string." };
    }
  }
}

export default function QueryString() {
  const [input, setInput] = useState("");
  const [removed, setRemoved] = useState<string[]>([]);
  const [value, setValue] = useState("");

  const parsed = useMemo(() => parse(input), [input]);

  const parts = useMemo<Part[]>(() => {
    if (!parsed.url) return [];
    const queryOnly = input.trim().startsWith("?") || input.trim().startsWith("&");
    return Array.from(parsed.url.searchParams.entries())
      .map(([name, val], index) => ({ key: `${index}:${name}`, name, value: val }))
      .filter((item) => !removed.includes(item.key));
  }, [parsed.url, input, removed]);

  const rebuilt = useMemo(() => {
    if (!parsed.url) return "";
    const url = new URL(parsed.url.toString());
    url.search = "";
    for (const item of parts) url.searchParams.append(item.name, item.value);
    const queryOnly = input.trim().startsWith("?") || input.trim().startsWith("&");
    return queryOnly ? `${url.search}` || "" : url.toString();
  }, [parsed.url, parts, input]);

  const host = parsed.url?.host ?? "";
  const isExample = host === "example.com";

  function reset(next: string) {
    setInput(next);
    setRemoved([]);
  }

  return (
    <div className="card p-5 sm:p-6">
      <Field label="URL or query string" hint="Paste a full link, or only the part after the ?">
        <input
          type="text"
          className="field font-mono text-xs"
          value={input}
          onChange={(event) => reset(event.target.value)}
          placeholder="https://example.com/page?utm_source=news&id=42"
          autoComplete="off"
          spellCheck={false}
        />
      </Field>

      {parsed.error ? (
        <div className="mt-4">
          <Note>{parsed.error}</Note>
        </div>
      ) : null}

      {parsed.url ? (
        <>
          <div className="mt-4">
            <Stats
              items={[
                { label: "protocol", value: parsed.url.protocol || "—" },
                { label: "host", value: isExample && !input.includes("example.com") ? "—" : host || "—" },
                { label: "path", value: parsed.url.pathname || "/" },
                { label: "hash", value: parsed.url.hash || "—" },
                { label: "params", value: String(parts.length) },
              ]}
            />
          </div>

          <div className="mt-5">
            <p className="label">Parameters</p>
            {parts.length ? (
              <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
                {parts.map((item) => (
                  <li key={item.key} className="flex flex-wrap items-center gap-3 px-3 py-2">
                    <span className="w-40 shrink-0 truncate font-mono text-[11px] text-muted">
                      {item.name || "(empty)"}
                    </span>
                    <span className="min-w-0 flex-1 break-words font-mono text-xs text-ink">
                      {item.value || <span className="text-muted">(empty)</span>}
                    </span>
                    <CopyButton value={item.value} label="Copy" className="btn-ghost px-2 py-1 text-[11px]" />
                    <button
                      type="button"
                      className="btn btn-ghost px-2 py-1 text-[11px]"
                      onClick={() => setRemoved((list) => [...list, item.key])}
                      aria-label={`Remove ${item.name || "empty parameter"}`}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-muted">This URL has no parameters.</p>
            )}
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between gap-2">
              <p className="label">Rebuilt link</p>
              <CopyButton value={rebuilt} className="px-2 py-1 text-[11px]" />
            </div>
            <p className="mt-1.5 break-all rounded-xl bg-[var(--color-sunken)] px-3 py-2 font-mono text-xs text-ink/90">
              {rebuilt || "—"}
            </p>
          </div>
        </>
      ) : null}

      <div className="mt-5 border-t border-line pt-4">
        <Field label="Encode or decode one value" hint="Percent encoding">
          <input
            type="text"
            className="field font-mono text-xs"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="a b&c"
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
        <div className="mt-2 space-y-1.5">
          {[
            { label: "Encoded", text: encodeURIComponent(value) },
            { label: "Decoded", text: safeDecode(value) },
          ].map((row) => (
            <div key={row.label} className="flex items-center gap-3">
              <span className="w-16 shrink-0 text-[11px] uppercase tracking-wide text-muted">
                {row.label}
              </span>
              <span className="min-w-0 flex-1 break-all font-mono text-xs text-ink">{row.text || "—"}</span>
              <CopyButton value={row.text} label="Copy" className="btn-ghost px-2 py-1 text-[11px]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function safeDecode(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
