"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton, Field, Note, Segmented } from "@/components/ui";

type Algorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

const ALGORITHMS: { value: Algorithm; label: string }[] = [
  { value: "SHA-1", label: "SHA-1" },
  { value: "SHA-256", label: "SHA-256" },
  { value: "SHA-384", label: "SHA-384" },
  { value: "SHA-512", label: "SHA-512" },
];

const FORMATS: { value: "hex" | "base64"; label: string }[] = [
  { value: "hex", label: "Hex" },
  { value: "base64", label: "Base64" },
];

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function toBase64(buffer: ArrayBuffer): string {
  let text = "";
  for (const byte of new Uint8Array(buffer)) text += String.fromCharCode(byte);
  return btoa(text);
}

function fromHex(value: string): Uint8Array<ArrayBuffer> | null {
  const clean = value.replace(/[\s:]/g, "");
  if (!clean || clean.length % 2 !== 0 || /[^0-9a-fA-F]/.test(clean)) return null;
  const out = new Uint8Array(clean.length / 2);
  for (let index = 0; index < out.length; index += 1) {
    out[index] = Number.parseInt(clean.slice(index * 2, index * 2 + 2), 16);
  }
  return out;
}

export default function HmacGenerator() {
  const [message, setMessage] = useState("");
  const [key, setKey] = useState("");
  const [algorithm, setAlgorithm] = useState<Algorithm>("SHA-256");
  const [format, setFormat] = useState<"hex" | "base64">("hex");
  const [keyHex, setKeyHex] = useState(false);
  const [mac, setMac] = useState("");
  const [hash, setHash] = useState("");
  const [failed, setFailed] = useState(false);

  const bytes = useMemo(() => {
    if (keyHex) return fromHex(key);
    return new TextEncoder().encode(key);
  }, [key, keyHex]);

  useEffect(() => {
    if (!message || !bytes) {
      setMac("");
      setHash("");
      setFailed(false);
      return;
    }

    let alive = true;
    const encoder = new TextEncoder();

    Promise.all([
      crypto.subtle.importKey("raw", bytes, { name: "HMAC", hash: algorithm }, false, ["sign"]),
      crypto.subtle.digest(algorithm, encoder.encode(message)),
    ])
      .then(async ([hmacKey, digest]) => {
        const signed = await crypto.subtle.sign("HMAC", hmacKey, encoder.encode(message));
        if (!alive) return;
        setMac(format === "hex" ? toHex(signed) : toBase64(signed));
        setHash(format === "hex" ? toHex(digest) : toBase64(digest));
        setFailed(false);
      })
      .catch(() => {
        if (!alive) return;
        setMac("");
        setHash("");
        setFailed(true);
      });

    return () => {
      alive = false;
    };
  }, [message, bytes, algorithm, format]);

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Message" hint={`${message.length} characters`}>
          <textarea
            className="field min-h-28 resize-y font-mono text-[13px] leading-relaxed"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Type the message to sign"
            spellCheck={false}
          />
        </Field>
        <Field label="Key" hint={keyHex ? "hex" : "text"}>
          <textarea
            className="field min-h-28 resize-y font-mono text-[13px] leading-relaxed"
            value={key}
            onChange={(event) => setKey(event.target.value)}
            placeholder={keyHex ? "6b6579" : "secret key"}
            spellCheck={false}
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <div className="space-y-1.5">
          <span className="label">Algorithm</span>
          <Segmented label="Algorithm" value={algorithm} onChange={setAlgorithm} options={ALGORITHMS} />
        </div>
        <div className="space-y-1.5">
          <span className="label">Output</span>
          <Segmented label="Output format" value={format} onChange={setFormat} options={FORMATS} />
        </div>
        <div className="space-y-1.5">
          <span className="label">Key format</span>
          <Segmented
            label="Key format"
            value={keyHex ? "hex" : "text"}
            onChange={(value) => setKeyHex(value === "hex")}
            options={[
              { value: "text", label: "Text" },
              { value: "hex", label: "Hex" },
            ]}
          />
        </div>
      </div>

      {keyHex && key && !bytes ? (
        <div className="mt-4">
          <Note>The key is not valid hex. Use whole pairs of 0-9 and a-f, such as 6b6579.</Note>
        </div>
      ) : null}

      {failed ? (
        <div className="mt-4">
          <Note>This browser did not sign the message. Use a newer browser on a secure connection.</Note>
        </div>
      ) : null}

      <div className="mt-5 divide-y divide-line rounded-lg border border-line">
        <div className="flex flex-wrap items-center gap-3 px-3 py-2.5">
          <span className="w-20 shrink-0 font-mono text-[11px] text-muted">HMAC</span>
          <code className="min-w-0 flex-1 break-all font-mono text-xs text-ink">{mac || "—"}</code>
          <CopyButton value={mac} label="Copy" className="btn-ghost px-2 py-1 text-[11px]" />
        </div>
        <div className="flex flex-wrap items-center gap-3 px-3 py-2.5">
          <span className="w-20 shrink-0 font-mono text-[11px] text-muted">Hash</span>
          <code className="min-w-0 flex-1 break-all font-mono text-xs text-ink">{hash || "—"}</code>
          <CopyButton value={hash} label="Copy" className="btn-ghost px-2 py-1 text-[11px]" />
        </div>
      </div>

      <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
        HMAC signs a message with a shared key, so a server can check that the message came from
        someone who holds the key. A plain hash has no key, so anyone can make one.
      </p>
    </div>
  );
}
