"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";

type Algorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";
type Choice = "all" | Algorithm;

const ALGORITHMS: Algorithm[] = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];

const CHOICES: { value: Choice; label: string }[] = [
  { value: "all", label: "All" },
  { value: "SHA-1", label: "SHA-1" },
  { value: "SHA-256", label: "SHA-256" },
  { value: "SHA-384", label: "SHA-384" },
  { value: "SHA-512", label: "SHA-512" },
];

async function digest(text: string, algorithm: Algorithm): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const buffer = await crypto.subtle.digest(algorithm, bytes);
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export default function HashGenerator() {
  const [text, setText] = useState("");
  const [upper, setUpper] = useState(false);
  const [pick, setPick] = useState<Choice>("all");
  const [hashes, setHashes] = useState<Record<Algorithm, string> | null>(null);
  const [busy, setBusy] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported(typeof crypto !== "undefined" && Boolean(crypto.subtle));
  }, []);

  useEffect(() => {
    if (!text) {
      setHashes(null);
      setBusy(false);
      return;
    }
    if (typeof crypto === "undefined" || !crypto.subtle) {
      setHashes(null);
      return;
    }

    let alive = true;
    setBusy(true);

    Promise.all(ALGORITHMS.map(async (algorithm) => [algorithm, await digest(text, algorithm)] as const))
      .then((entries) => {
        if (!alive) return;
        setHashes(Object.fromEntries(entries) as Record<Algorithm, string>);
      })
      .catch(() => {
        if (alive) setHashes(null);
      })
      .finally(() => {
        if (alive) setBusy(false);
      });

    return () => {
      alive = false;
    };
  }, [text]);

  const bytes = useMemo(() => (text ? new TextEncoder().encode(text).length : 0), [text]);
  const shown = pick === "all" ? ALGORITHMS : [pick];

  return (
    <div className="card p-5 sm:p-6">
      <Field label="Text" hint={`${text.length} characters`}>
        <textarea
          className="field min-h-32 resize-y font-mono text-[13px] leading-relaxed"
          placeholder="Type or paste the text to hash"
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
        />
      </Field>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Segmented label="Hash length" value={pick} onChange={setPick} options={CHOICES} />
        <Check label="Upper case" checked={upper} onChange={setUpper} />
      </div>

      {!supported ? (
        <div className="mt-4">
          <Note>
            This browser does not offer hashing here. Use a newer browser, and check that the page
            runs on a secure connection.
          </Note>
        </div>
      ) : null}

      {hashes ? (
        <div className="mt-5 divide-y divide-line rounded-lg border border-line">
          {shown.map((algorithm) => {
            const value = upper ? hashes[algorithm].toUpperCase() : hashes[algorithm];
            return (
              <div key={algorithm} className="flex items-center gap-3 px-3 py-2">
                <span className="w-16 shrink-0 font-mono text-[11px] text-muted">{algorithm}</span>
                <code className="min-w-0 flex-1 truncate font-mono text-xs text-ink/90">
                  {value}
                </code>
                <CopyButton
                  value={value}
                  label="Copy"
                  className="btn-ghost px-2 py-1 text-[11px]"
                />
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-5 rounded-xl border border-line bg-panel px-3 py-7 text-center text-xs text-muted">
          {busy ? "Working out the hash." : "Type or paste text to get a hash."}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "characters", value: String(text.length) },
            { label: "bytes", value: String(bytes) },
          ]}
        />
      </div>

      <div className="mt-4">
        <Note>SHA-1 is old. Do not use it for passwords or signatures. Use SHA-256 or longer.</Note>
      </div>
    </div>
  );
}
