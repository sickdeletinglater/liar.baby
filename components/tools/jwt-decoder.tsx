"use client";

import { useMemo, useState } from "react";
import { CopyButton, Note } from "@/components/ui";

const SAMPLE =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

type Claim = {
  name: string;
  value: string;
  tone: "ok" | "warn" | "muted";
};

type DecodedToken = {
  header: string;
  payload: string;
  signature: string;
  claims: Claim[];
};

const toneClass: Record<Claim["tone"], string> = {
  ok: "text-accent",
  warn: "text-red-300",
  muted: "text-muted",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function decodePart(part: string): unknown {
  const normalized = part.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
}

function seconds(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function formatTime(value: number): string {
  const date = new Date(value * 1000);
  return Number.isNaN(date.getTime())
    ? "invalid time"
    : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function claimRows(payload: Record<string, unknown>): Claim[] {
  const rows: Claim[] = [];
  const now = Date.now() / 1000;

  const exp = seconds(payload.exp);
  if (exp !== null) {
    const expired = now >= exp;
    rows.push({
      name: "exp",
      value: `${formatTime(exp)} · ${expired ? "expired" : "valid"}`,
      tone: expired ? "warn" : "ok",
    });
  }

  const iat = seconds(payload.iat);
  if (iat !== null) {
    rows.push({ name: "iat", value: formatTime(iat), tone: "muted" });
  }

  const nbf = seconds(payload.nbf);
  if (nbf !== null) {
    const early = now < nbf;
    rows.push({
      name: "nbf",
      value: `${formatTime(nbf)} · ${early ? "not active yet" : "active"}`,
      tone: early ? "warn" : "ok",
    });
  }

  return rows;
}

export default function JwtDecoder() {
  const [token, setToken] = useState("");

  const decoded = useMemo<{ data: DecodedToken | null; error: string }>(() => {
    const value = token.trim();
    if (!value) return { data: null, error: "" };

    const parts = value.split(".");
    if (parts.length !== 3) {
      return { data: null, error: "A JWT needs three parts separated by dots." };
    }

    try {
      const header = decodePart(parts[0]);
      const payload = decodePart(parts[1]);
      return {
        error: "",
        data: {
          header: JSON.stringify(header, null, 2) ?? "null",
          payload: JSON.stringify(payload, null, 2) ?? "null",
          signature: parts[2],
          claims: isRecord(payload) ? claimRows(payload) : [],
        },
      };
    } catch (cause) {
      return {
        data: null,
        error:
          cause instanceof Error
            ? cause.message
            : "This token could not be decoded. Check that the parts are base64url JSON.",
      };
    }
  }, [token]);

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="label">JSON Web Token</span>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => setToken(SAMPLE)}
          >
            Sample
          </button>
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => setToken("")}
            disabled={!token}
          >
            Clear
          </button>
        </div>
      </div>

      <textarea
        value={token}
        onChange={(event) => setToken(event.target.value)}
        aria-label="JWT"
        spellCheck={false}
        autoComplete="off"
        placeholder="Paste a JWT: header.payload.signature"
        className="field mt-2 min-h-36 resize-y font-mono text-xs leading-relaxed"
      />

      {decoded.error ? (
        <div className="mt-4">
          <Note>{decoded.error}</Note>
        </div>
      ) : null}

      {decoded.data ? (
        <>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="label">Header</span>
                <CopyButton value={decoded.data.header} label="Copy" />
              </div>
              <pre className="min-h-48 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-ink/90">
                {decoded.data.header}
              </pre>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="label">Payload</span>
                <CopyButton value={decoded.data.payload} label="Copy" />
              </div>
              <pre className="min-h-48 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-ink/90">
                {decoded.data.payload}
              </pre>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="label">Signature</span>
            <code className="min-w-0 flex-1 truncate rounded-lg border border-line bg-bg px-2 py-1.5 font-mono text-[11px] text-muted">
              {decoded.data.signature || "none"}
            </code>
            <CopyButton value={decoded.data.signature} label="Copy" />
          </div>

          {decoded.data.claims.length ? (
            <dl className="mt-4 grid gap-2 sm:grid-cols-3">
              {decoded.data.claims.map((claim) => (
                <div key={claim.name} className="rounded-xl border border-line bg-bg/60 p-3">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    {claim.name}
                  </dt>
                  <dd className={`mt-1 text-xs leading-relaxed ${toneClass[claim.tone]}`}>
                    {claim.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-4 text-xs text-muted">No dates in this token.</p>
          )}

        </>
      ) : null}
    </div>
  );
}
