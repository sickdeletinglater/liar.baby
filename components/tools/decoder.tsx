"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Segmented, Slider } from "@/components/ui";
import {
  CIPHER_OPTIONS,
  SAMPLES,
  classifyAndDecode,
  runManual,
  type CipherId,
} from "@/lib/text/decoder";

const COPRIMES = [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25];

export default function CipherDecoder() {
  const [input, setInput] = useState("");
  const [manual, setManual] = useState(false);
  const [cipher, setCipher] = useState<CipherId>("caesar");
  const [direction, setDirection] = useState<"decode" | "encode">("decode");
  const [shift, setShift] = useState(3);
  const [key, setKey] = useState("");
  const [a, setA] = useState(5);
  const [b, setB] = useState(8);
  const [rails, setRails] = useState(3);

  const candidates = useMemo(() => (manual ? [] : classifyAndDecode(input)), [input, manual]);

  const manualResult = useMemo(() => {
    if (!manual || !input.trim()) return { text: "", error: "" };
    try {
      return {
        text: runManual(input, cipher, direction === "decode", { shift, key, a, b, rails }),
        error: "",
      };
    } catch (cause) {
      return {
        text: "",
        error: cause instanceof Error ? cause.message : "This input could not be decoded.",
      };
    }
  }, [a, b, cipher, direction, input, key, manual, rails, shift]);

  return (
    <div className="card p-5 sm:p-6">
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <Field label="Input" className="min-w-0 flex-1">
            <textarea
              aria-label="Text to decode"
              className="field min-h-36 resize-y font-mono text-xs"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Paste text to decode"
              spellCheck={false}
            />
          </Field>
          <div className="flex gap-2">
            <select
              aria-label="Load a sample"
              className="field w-32"
              value=""
              onChange={(event) => {
                const sample = SAMPLES.find((item) => item.label === event.target.value);
                if (sample) setInput(sample.text);
              }}
            >
              <option value="">Sample</option>
              {SAMPLES.map((sample) => (
                <option key={sample.label} value={sample.label}>
                  {sample.label}
                </option>
              ))}
            </select>
            <button type="button" className="btn" onClick={() => setInput("")}>
              Clear
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            label="Mode"
            value={manual ? "manual" : "auto"}
            onChange={(value) => setManual(value === "manual")}
            options={[
              { value: "auto", label: "Auto" },
              { value: "manual", label: "Manual" },
            ]}
          />
          {manual ? (
            <>
              <Segmented
                label="Direction"
                value={direction}
                onChange={setDirection}
                options={[
                  { value: "decode", label: "Decode" },
                  { value: "encode", label: "Encode" },
                ]}
              />
              <select
                aria-label="Cipher or encoding"
                className="field w-40"
                value={cipher}
                onChange={(event) => setCipher(event.target.value as CipherId)}
              >
                {CIPHER_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </>
          ) : null}
        </div>

        {manual ? (
          <div className="grid gap-4 rounded-xl border border-line bg-bg/40 p-4 sm:grid-cols-2">
            {cipher === "caesar" ? (
              <Slider
                label="Shift"
                value={shift}
                min={1}
                max={25}
                onChange={setShift}
                display={String(shift)}
              />
            ) : null}
            {cipher === "vigenere" ? (
              <Field label="Keyword">
                <input
                  className="field"
                  value={key}
                  onChange={(event) => setKey(event.target.value)}
                  placeholder="SECRET"
                />
              </Field>
            ) : null}
            {cipher === "affine" ? (
              <>
                <Field label="a">
                  <select
                    aria-label="Affine a"
                    className="field"
                    value={a}
                    onChange={(event) => setA(Number(event.target.value))}
                  >
                    {COPRIMES.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </Field>
                <Slider label="b" value={b} min={0} max={25} onChange={setB} display={String(b)} />
              </>
            ) : null}
            {cipher === "railfence" ? (
              <Slider
                label="Rails"
                value={rails}
                min={2}
                max={10}
                onChange={setRails}
                display={String(rails)}
              />
            ) : null}
            {["rot13", "rot47", "atbash", "base64", "base32", "hex", "binary", "url", "morse", "a1z26", "bacon"].includes(
              cipher,
            ) ? (
              <p className="text-xs leading-relaxed text-muted sm:col-span-2">
                No key needed.
              </p>
            ) : null}
          </div>
        ) : null}

        {manual ? (
          <div className="space-y-2">
            {manualResult.error ? (
              <Note>{manualResult.error}</Note>
            ) : (
              <div className="rounded-xl border border-line bg-bg/60 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="label">Output</span>
                  <CopyButton value={manualResult.text} />
                </div>
                <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink/90">
                  {manualResult.text || "The result appears here."}
                </pre>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="label">Candidates</span>
              <span className="font-mono text-[10px] text-muted">{candidates.length}</span>
            </div>
            {candidates.length ? (
              <ul className="space-y-2">
                {candidates.map((candidate) => (
                  <li key={`${candidate.label}-${candidate.text}`} className="rounded-xl border border-line bg-bg/50 p-3">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-accent">
                        {candidate.label}
                      </span>
                      <CopyButton value={candidate.text} />
                    </div>
                    <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink/90">
                      {candidate.text}
                    </pre>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-line bg-bg/40 p-4 text-sm text-muted">
                No result. Try Manual mode.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
