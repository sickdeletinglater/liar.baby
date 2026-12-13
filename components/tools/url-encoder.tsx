"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import { downloadText } from "@/lib/utils";

type Mode = "encode" | "decode";
type Scope = "component" | "full";

export default function UrlEncoder() {
  const [mode, setMode] = useState<Mode>("encode");
  const [scope, setScope] = useState<Scope>("component");
  const [plusAsSpace, setPlusAsSpace] = useState(false);
  const [input, setInput] = useState("");

  const result = useMemo(() => {
    if (!input) return { value: "", error: "" };
    try {
      if (mode === "encode") {
        return {
          value: scope === "component" ? encodeURIComponent(input) : encodeURI(input),
          error: "",
        };
      }
      const prepared = plusAsSpace ? input.replace(/\+/g, " ") : input;
      return {
        value: scope === "component" ? decodeURIComponent(prepared) : decodeURI(prepared),
        error: "",
      };
    } catch {
      return {
        value: "",
        error: "This text has an invalid escape.",
      };
    }
  }, [input, mode, scope, plusAsSpace]);

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "encode", label: "Encode" },
            { value: "decode", label: "Decode" },
          ]}
        />
        <Segmented
          label="Type"
          value={scope}
          onChange={setScope}
          options={[
            { value: "component", label: "Value" },
            { value: "full", label: "Full URL" },
          ]}
        />
        {mode === "decode" ? (
          <Check label="Plus = space" checked={plusAsSpace} onChange={setPlusAsSpace} />
        ) : null}
      </div>


      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Field label="Input" hint={mode === "encode" ? "plain text" : "encoded text"}>
          <textarea
            className="field min-h-52 resize-y font-mono text-sm leading-relaxed"
            value={input}
            spellCheck={false}
            onChange={(event) => setInput(event.target.value)}
            placeholder={
              mode === "encode"
                ? "hello world & friends"
                : "hello%20world%20%26%20friends"
            }
          />
        </Field>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="label">Output</span>
            <div className="flex gap-2">
              <CopyButton value={result.value} />
              <button
                type="button"
                className="btn"
                onClick={() => {
                  if (result.value) {
                    setInput(result.value);
                    setMode(mode === "encode" ? "decode" : "encode");
                  }
                }}
                disabled={!result.value}
              >
                Swap
              </button>
            </div>
          </div>
          <pre className="min-h-52 max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-md border border-line bg-bg p-3 font-mono text-sm leading-relaxed text-ink/90">
            {result.value || <span className="text-muted">The result appears here.</span>}
          </pre>
          {result.error ? <Note>{result.error}</Note> : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "input", value: input ? `${input.length} chars` : "—" },
            { label: "output", value: result.value ? `${result.value.length} chars` : "—" },
          ]}
        />
        <div className="flex gap-2">
          <button
            type="button"
            className="btn"
            onClick={() => downloadText(result.value, "url-encoded.txt")}
            disabled={!result.value}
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
