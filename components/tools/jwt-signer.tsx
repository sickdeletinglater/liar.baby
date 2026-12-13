"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";
import { randomSecret, readPayload, signJwt } from "@/lib/dev/jwt-sign";

const HEADER = `{
  "alg": "HS256",
  "typ": "JWT"
}`;

const PAYLOAD = `{
  "sub": "1234567890",
  "name": "Ada Lovelace",
  "iat": 1700000000
}`;

function readJson(text: string): { value: unknown; error: string } {
  try {
    return { value: JSON.parse(text) as unknown, error: "" };
  } catch {
    return { value: null, error: "Header and payload must be valid JSON." };
  }
}

export default function JwtSigner() {
  const [header, setHeader] = useState(HEADER);
  const [payload, setPayload] = useState(PAYLOAD);
  const [secret, setSecret] = useState("");
  const [showSecret, setShowSecret] = useState(true);
  const [token, setToken] = useState("");
  const [error, setError] = useState("");

  const parsed = useMemo(() => {
    const head = readJson(header);
    const body = readJson(payload);
    if (head.error || body.error) return { header: null, payload: null, error: head.error || body.error };
    const algorithm = (head.value as { alg?: unknown })?.alg;
    if (algorithm !== "HS256") return { header: null, payload: null, error: "The header must use HS256." };
    return { header: head.value, payload: body.value, error: "" };
  }, [header, payload]);

  useEffect(() => {
    if (!parsed.header || !parsed.payload || !secret) {
      setToken("");
      setError("");
      return;
    }
    let alive = true;
    if (typeof crypto === "undefined" || !crypto.subtle) {
      setError("This browser cannot sign on this page. Use a secure connection and a newer browser.");
      return;
    }
    signJwt(parsed.header, parsed.payload, secret)
      .then((value) => {
        if (alive) {
          setToken(value);
          setError("");
        }
      })
      .catch((cause: unknown) => {
        if (alive) {
          setToken("");
          setError(cause instanceof Error ? cause.message : "The token could not be signed.");
        }
      });
    return () => {
      alive = false;
    };
  }, [parsed, secret]);

  const claims = token ? readPayload(token) : null;
  const exp = typeof claims?.exp === "number" ? claims.exp : null;
  const iat = typeof claims?.iat === "number" ? claims.iat : null;

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Header">
          <textarea
            className="field min-h-28 resize-y font-mono text-xs leading-relaxed"
            value={header}
            onChange={(event) => setHeader(event.target.value)}
            spellCheck={false}
          />
        </Field>
        <Field label="Payload">
          <textarea
            className="field min-h-28 resize-y font-mono text-xs leading-relaxed"
            value={payload}
            onChange={(event) => setPayload(event.target.value)}
            spellCheck={false}
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <Field label="Secret (HS256)" className="min-w-64 flex-1" hint="kept in this tab">
          <div className="flex gap-2">
            <input
              type={showSecret ? "text" : "password"}
              className="field font-mono text-xs"
              value={secret}
              onChange={(event) => setSecret(event.target.value)}
              placeholder="Paste or generate a secret"
              autoComplete="off"
              spellCheck={false}
            />
            <button type="button" className="btn shrink-0 px-2.5 py-1 text-xs" onClick={() => setShowSecret((value) => !value)}>
              {showSecret ? "Hide" : "Show"}
            </button>
            <button type="button" className="btn shrink-0 px-2.5 py-1 text-xs" onClick={() => setSecret(randomSecret())}>
              Random
            </button>
          </div>
        </Field>
      </div>

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      <div className="mt-5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="label">Token</span>
          <CopyButton value={token} label="Copy" />
        </div>
        <textarea
          readOnly
          value={token}
          aria-label="Signed token"
          placeholder="Add a secret to sign the token."
          className="field min-h-32 resize-y break-all font-mono text-xs leading-relaxed"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "algorithm", value: "HS256" },
            { label: "issued", value: iat ? new Date(iat * 1000).toLocaleString() : "—" },
            { label: "expires", value: exp ? new Date(exp * 1000).toLocaleString() : "—" },
          ]}
        />
      </div>

      <div className="mt-4">
        <Note>
          The secret never leaves this tab, but it sits in page memory. Use a test secret here, not a
          production key. The signature is only as strong as the secret.
        </Note>
      </div>
    </div>
  );
}
