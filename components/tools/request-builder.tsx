"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";
import {
  METHODS,
  type Pair,
  type RequestResult,
  sendRequest,
  toCurl,
} from "@/lib/dev/request";
import { formatBytes } from "@/lib/utils";

function PairEditor({
  label,
  rows,
  onChange,
}: {
  label: string;
  rows: Pair[];
  onChange: (rows: Pair[]) => void;
}) {
  function update(index: number, key: "key" | "value", value: string) {
    onChange(rows.map((row, at) => (at === index ? { ...row, [key]: value } : row)));
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="label">{label}</span>
        <button
          type="button"
          className="btn px-2 py-0.5 text-[11px]"
          onClick={() => onChange([...rows, { key: "", value: "" }])}
        >
          Add
        </button>
      </div>
      <div className="space-y-1.5">
        {rows.length ? (
          rows.map((row, index) => (
            <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-1.5">
              <input
                className="field px-2 py-1 font-mono text-xs"
                value={row.key}
                onChange={(event) => update(index, "key", event.target.value)}
                placeholder="Name"
                aria-label={`${label} name ${index + 1}`}
                spellCheck={false}
              />
              <input
                className="field px-2 py-1 font-mono text-xs"
                value={row.value}
                onChange={(event) => update(index, "value", event.target.value)}
                placeholder="Value"
                aria-label={`${label} value ${index + 1}`}
                spellCheck={false}
              />
              <button
                type="button"
                className="btn px-2 py-1 text-xs"
                aria-label={`Remove ${label.toLowerCase()} row ${index + 1}`}
                onClick={() => onChange(rows.filter((_, at) => at !== index))}
              >
                ×
              </button>
            </div>
          ))
        ) : (
          <p className="rounded-lg border border-dashed border-line px-3 py-2 text-[11px] text-muted">
            None yet.
          </p>
        )}
      </div>
    </div>
  );
}

export default function RequestBuilder() {
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("https://httpbin.org/get");
  const [params, setParams] = useState<Pair[]>([{ key: "q", value: "liar.baby" }]);
  const [headers, setHeaders] = useState<Pair[]>([{ key: "Accept", value: "application/json" }]);
  const [body, setBody] = useState("");
  const [result, setResult] = useState<RequestResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const spec = useMemo(
    () => ({ method, url, params, headers, body }),
    [method, url, params, headers, body],
  );
  const curl = useMemo(() => toCurl(spec), [spec]);
  const canSendBody = method !== "GET" && method !== "HEAD";

  async function send() {
    setBusy(true);
    setError("");
    try {
      const response = await sendRequest(spec);
      setResult(response);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? `${cause.message}. The request could not be completed.`
          : "The request failed. The target may not allow this request.",
      );
      setResult(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          className="btn px-2.5 py-1 text-xs"
          onClick={() => {
            setMethod("GET");
            setUrl("https://httpbin.org/get");
            setParams([{ key: "q", value: "liar.baby" }]);
            setHeaders([{ key: "Accept", value: "application/json" }]);
            setBody("");
            setResult(null);
            setError("");
          }}
        >
          Sample
        </button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-[120px_1fr]">
        <Field label="Method">
          <select
            className="field"
            value={method}
            onChange={(event) => setMethod(event.target.value)}
            aria-label="HTTP method"
          >
            {METHODS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>
        <Field label="URL">
          <input
            className="field font-mono text-xs"
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://api.example.com/path"
            aria-label="Request URL"
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <PairEditor label="Query parameters" rows={params} onChange={setParams} />
        <PairEditor label="Headers" rows={headers} onChange={setHeaders} />
      </div>

      <div className="mt-4">
        <Field label="Body" hint={canSendBody ? "optional" : "not sent with this method"}>
          <textarea
            className="field min-h-24 resize-y font-mono text-xs"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder={canSendBody ? "{\n  \"hello\": \"world\"\n}" : "GET and HEAD do not send a body."}
            aria-label="Request body"
            disabled={!canSendBody}
            spellCheck={false}
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void send()}>
          {busy ? "Sending…" : "Send request"}
        </button>
        <CopyButton value={curl} label="Copy" />
      </div>

      <div className="mt-4">
        <span className="label">Command</span>
        <pre className="mt-1 max-h-40 overflow-auto rounded-xl border border-line bg-bg p-3 font-mono text-[11px] leading-relaxed text-ink/90">
          {curl}
        </pre>
      </div>

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      {result ? (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-bg px-4 py-3">
            <span
              className={
                result.status >= 200 && result.status < 400
                  ? "font-mono text-lg text-emerald-300"
                  : "font-mono text-lg text-red-300"
              }
            >
              {result.status} {result.statusText}
            </span>
            <Stats
              items={[
                { label: "time", value: `${Math.round(result.elapsed)} ms` },
                { label: "size", value: formatBytes(result.bytes) },
                { label: "type", value: result.contentType.split(";")[0] || "—" },
              ]}
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="label">Response headers</span>
              <CopyButton
                value={result.headers.map((header) => `${header.key}: ${header.value}`).join("\n")}
                label="Copy"
              />
            </div>
            <pre className="mt-1 max-h-40 overflow-auto rounded-xl border border-line bg-bg p-3 font-mono text-[11px] leading-relaxed text-ink/90">
              {result.headers.map((header) => `${header.key}: ${header.value}`).join("\n")}
            </pre>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="label">Response body</span>
              <CopyButton value={result.body} label="Copy" />
            </div>
            <pre className="mt-1 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-ink/90">
              {result.body || "(empty body)"}
            </pre>
          </div>

          <p className="break-all font-mono text-[10px] leading-relaxed text-muted">{result.url}</p>
        </div>
      ) : null}

    </div>
  );
}
