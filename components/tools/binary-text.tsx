"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import { cn, downloadText, formatBytes } from "@/lib/utils";

type Direction = "encode" | "decode";

export default function BinaryText() {
  const [direction, setDirection] = useState<Direction>("encode");
  const [input, setInput] = useState("");

  const result = useMemo(() => {
    if (direction === "encode") {
      if (!input) return { output: "", error: "", bytes: 0, bits: 0 };
      const bytes = new TextEncoder().encode(input);
      const output = Array.from(bytes)
        .map((byte) => byte.toString(2).padStart(8, "0"))
        .join(" ");
      return { output, error: "", bytes: bytes.length, bits: bytes.length * 8 };
    }

    const clean = input.replace(/\s+/g, "");
    if (!clean) return { output: "", error: "", bytes: 0, bits: 0 };

    const invalid = clean.search(/[^01]/);
    if (invalid !== -1) {
      return {
        output: "",
        error: `Invalid character “${clean[invalid]}” at position ${invalid + 1}. Use only 0 and 1.`,
        bytes: 0,
        bits: clean.length,
      };
    }
    if (clean.length % 8 !== 0) {
      return {
        output: "",
        error: `The input has ${clean.length} bits. Add ${8 - (clean.length % 8)} more to complete the last byte.`,
        bytes: 0,
        bits: clean.length,
      };
    }

    const bytes = new Uint8Array(clean.length / 8);
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Number.parseInt(clean.slice(index * 8, index * 8 + 8), 2);
    }

    try {
      const output = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      return { output, error: "", bytes: bytes.length, bits: clean.length };
    } catch {
      return {
        output: "",
        error: "These bytes are not valid text.",
        bytes: bytes.length,
        bits: clean.length,
      };
    }
  }, [direction, input]);

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Conversion direction"
          value={direction}
          onChange={(value) => {
            if (value !== direction && result.output) setInput(result.output);
            else setInput("");
            setDirection(value);
          }}
          options={[
            { value: "encode", label: "Text → Binary" },
            { value: "decode", label: "Binary → Text" },
          ]}
        />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Field label="Input" hint={direction === "encode" ? "text" : "binary"}>
          <textarea
            className="field min-h-52 resize-y font-mono text-sm leading-relaxed"
            value={input}
            spellCheck={false}
            onChange={(event) => setInput(event.target.value)}
            placeholder={
              direction === "encode"
                ? "Hello, world"
                : "01001000 01101001 00100000 01101100 01101001 01100001 01110010"
            }
          />
        </Field>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="label">Output</span>
            <div className="flex gap-2">
              <CopyButton value={result.output} />
              <button
                type="button"
                className="btn"
                onClick={() => setInput(result.output)}
                disabled={!result.output}
              >
                Use as input
              </button>
            </div>
          </div>
          <pre
            className={cn(
              "min-h-52 max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-md border border-line bg-bg p-3 font-mono text-sm leading-relaxed",
              result.output ? "text-ink/90" : "text-muted",
            )}
          >
            {result.output || "The result appears here."}
          </pre>
        </div>
      </div>

      {result.error ? <div className="mt-4"><Note>{result.error}</Note></div> : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "bytes", value: result.bytes ? `${result.bytes}` : "—" },
            { label: "bits", value: result.bits ? `${result.bits}` : "—" },
            {
              label: "output",
              value: result.output ? formatBytes(new TextEncoder().encode(result.output).length) : "—",
            },
          ]}
        />
        <div className="flex gap-2">
          <button
            type="button"
            className="btn"
            onClick={() => downloadText(result.output, direction === "encode" ? "text-binary.txt" : "binary-text.txt")}
            disabled={!result.output}
          >
            Download
          </button>
          <button type="button" className="btn" onClick={() => setInput("")} disabled={!input}>
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
