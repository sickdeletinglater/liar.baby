"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import { base64ToBytes, bytesToBase64 } from "@/lib/text/base64";
import { formatBytes } from "@/lib/utils";

type InputFormat = "text" | "binary" | "hex" | "base64" | "url";

const formatOptions: { value: InputFormat; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "binary", label: "Binary" },
  { value: "hex", label: "Hex" },
  { value: "base64", label: "Base64" },
  { value: "url", label: "URL" },
];

const placeholders: Record<InputFormat, string> = {
  text: "Type or paste text…",
  binary: "01001000 01101001",
  hex: "48 65 6c 6c 6f",
  base64: "SGVsbG8sIHdvcmxkIQ==",
  url: "Hello%2C%20world%21",
};

function decodeBytes(text: string, format: InputFormat): Uint8Array {
  switch (format) {
    case "text":
      return new TextEncoder().encode(text);
    case "binary": {
      const clean = text.replace(/\s/g, "");
      if (!clean) return new Uint8Array();
      if (!/^[01]+$/.test(clean)) throw new Error("Binary input can only contain 0 and 1.");
      if (clean.length % 8 !== 0) throw new Error("Binary input must have groups of 8 bits.");
      const bytes = new Uint8Array(clean.length / 8);
      for (let index = 0; index < bytes.length; index += 1) {
        bytes[index] = Number.parseInt(clean.slice(index * 8, index * 8 + 8), 2);
      }
      return bytes;
    }
    case "hex": {
      const clean = text.replace(/0x/gi, "").replace(/[\s:_-]/g, "");
      if (!clean) return new Uint8Array();
      if (!/^[0-9a-f]+$/i.test(clean)) throw new Error("Hex input can only contain 0–9 and a–f.");
      if (clean.length % 2 !== 0) throw new Error("Hex input must have pairs of digits.");
      const bytes = new Uint8Array(clean.length / 2);
      for (let index = 0; index < bytes.length; index += 1) {
        bytes[index] = Number.parseInt(clean.slice(index * 2, index * 2 + 2), 16);
      }
      return bytes;
    }
    case "base64":
      try {
        return base64ToBytes(text);
      } catch {
        throw new Error("This Base64 value is not valid.");
      }
    case "url":
      try {
        return new TextEncoder().encode(decodeURIComponent(text));
      } catch {
        throw new Error("This URL encoding is not valid.");
      }
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function hexFrom(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(" ");
}

function binaryFrom(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(2).padStart(8, "0")).join(" ");
}

export default function Encoder() {
  const [format, setFormat] = useState<InputFormat>("text");
  const [input, setInput] = useState("Hello, world!");

  const decoded = useMemo(() => {
    if (!input) return { bytes: new Uint8Array(), text: "", invalid: false, error: "" };
    try {
      const bytes = decodeBytes(input, format);
      let text = "";
      let invalid = false;
      try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch {
        text = new TextDecoder("utf-8").decode(bytes);
        invalid = true;
      }
      return { bytes, text, invalid, error: "" };
    } catch (cause) {
      return {
        bytes: new Uint8Array(),
        text: "",
        invalid: false,
        error: cause instanceof Error ? cause.message : "This input is not valid.",
      };
    }
  }, [input, format]);

  const rows = [
    { label: "UTF-8 text", value: decoded.text },
    { label: "Base64", value: decoded.bytes.length ? bytesToBase64(decoded.bytes) : "" },
    { label: "Hex", value: hexFrom(decoded.bytes) },
    { label: "Binary", value: binaryFrom(decoded.bytes) },
    { label: "URL encoded", value: decoded.bytes.length ? encodeURIComponent(decoded.text) : "" },
    { label: "HTML entities", value: decoded.text ? escapeHtml(decoded.text) : "" },
  ];

  return (
    <div className="card p-5 sm:p-6">
      <Segmented
        label="Input format"
        value={format}
        onChange={(value) => {
          setFormat(value);
          setInput("");
        }}
        options={formatOptions}
        className="flex-wrap"
      />

      <div className="mt-5">
        <Field label={`${formatOptions.find((item) => item.value === format)?.label ?? "Value"} input`}>
          <textarea
            className="field min-h-36 resize-y font-mono text-sm leading-relaxed"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={placeholders[format]}
            aria-label="Input to encode"
            spellCheck={false}
          />
        </Field>
      </div>

      {decoded.error ? (
        <div className="mt-4">
          <Note>{decoded.error}</Note>
        </div>
      ) : null}
      {decoded.invalid ? (
        <div className="mt-4">
          <Note>These bytes are not valid UTF-8 text.</Note>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "bytes", value: formatBytes(decoded.bytes.length) },
            { label: "characters", value: String(decoded.text.length) },
            { label: "base64", value: String(decoded.bytes.length ? bytesToBase64(decoded.bytes).length : 0) },
          ]}
        />
        <CopyButton value={rows[0]?.value ?? ""} label="Copy text" />
      </div>

      <div className="mt-5 grid gap-3">
        {rows.map((row) => (
          <div key={row.label} className="rounded-xl border border-line bg-bg p-3">
            <div className="flex items-center justify-between gap-3">
              <span className="label">{row.label}</span>
              <CopyButton value={row.value} label="Copy" className="px-2 py-1 text-[11px]" />
            </div>
            <pre className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap break-all font-mono text-xs leading-relaxed text-ink/90">
              {row.value || <span className="text-muted">—</span>}
            </pre>
          </div>
        ))}
      </div>

    </div>
  );
}
