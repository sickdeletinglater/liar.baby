"use client";

import { useEffect, useState } from "react";
import { CopyButton, Note, Stats } from "@/components/ui";
import { inspectSshKey, type SshKeyReport } from "@/lib/dev/ssh-key";

const SAMPLE =
  "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOceCAv8X+W3RxMxZjFAJIVhA4wHJpejxSyGi4pzHs58 ada@example.com";

export default function SshKeyInspector() {
  const [input, setInput] = useState("");
  const [report, setReport] = useState<SshKeyReport | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const text = input.trim();
    if (!text) {
      setReport(null);
      setError("");
      return;
    }
    let alive = true;
    if (typeof crypto === "undefined" || !crypto.subtle) {
      setError("This browser cannot read the fingerprint on this page. Use a secure connection.");
      return;
    }
    inspectSshKey(text)
      .then((value) => {
        if (!alive) return;
        setReport(value);
        setError(value.error);
      })
      .catch(() => {
        if (alive) {
          setReport(null);
          setError("This key could not be read.");
        }
      });
    return () => {
      alive = false;
    };
  }, [input]);

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="label">OpenSSH public key</span>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            onClick={() => setInput(SAMPLE)}
          >
            Sample
          </button>
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            disabled={!input}
            onClick={() => setInput("")}
          >
            Clear
          </button>
        </div>
      </div>

      <textarea
        className="field mt-2 min-h-32 resize-y font-mono text-xs leading-relaxed"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="ssh-ed25519 AAAA... you@host"
        spellCheck={false}
        autoComplete="off"
        aria-label="OpenSSH public key"
      />

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      {report && !report.error ? (
        <>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-bg p-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">type</span>
              <p className="mt-1 break-all font-mono text-xs text-ink">{report.type}</p>
            </div>
            <div className="rounded-xl border border-line bg-bg p-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">bits</span>
              <p className="mt-1 font-mono text-xs text-ink">{report.bits ?? "unknown"}</p>
            </div>
            <div className="rounded-xl border border-line bg-bg p-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">comment</span>
              <p className="mt-1 truncate text-xs text-ink">{report.comment || "—"}</p>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="label">SHA-256 fingerprint</span>
              <CopyButton value={report.fingerprint} label="Copy" />
            </div>
            <code className="mt-1 block break-all rounded-lg border border-line bg-bg p-3 font-mono text-[11px] text-ink/90">
              {report.fingerprint}
            </code>
          </div>

          <div className="mt-4">
            <Stats
              items={[
                { label: "type", value: report.type || "—" },
                { label: "bits", value: report.bits ? String(report.bits) : "unknown" },
              ]}
            />
          </div>

          {report.bits !== null && report.bits < 2048 && report.type === "ssh-rsa" ? (
            <div className="mt-4">
              <Note>An RSA key under 2048 bits is weak. Make a new key with 3072 bits or more.</Note>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
