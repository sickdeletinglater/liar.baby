"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, DropZone, Field, Note, Stats } from "@/components/ui";
import {
  fontFaceCss,
  readFontInfo,
  subsetFont,
  subsetName,
  uniqueCharacters,
  type FontInfo,
  type FontSubset,
} from "@/lib/typography/font-subset";
import { downloadBlob, formatBytes } from "@/lib/utils";

const BASIC =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,!?&@#%()[]{}:;'\"-–—…";
const LATIN1 =
  `${BASIC}ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ`;
const PUNCTUATION = "¡¿«»‹›“”‘’–—…†‡•‰′″€£¥¢©®™§¶";
const GREEK = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩαβγδεζηθικλμνξοπρστυφχψω";
const CYRILLIC = "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя";
const MATH = "±×÷=≠≈≤≥∞∑∏√∫∂∆∇∈∉⊂⊃∪∩∧∨¬∀∃∅";
const CURRENCY = "$€£¥₹₽₩₪₫₴₦₱₲₵₡";

const PRESETS = [
  { label: "Basic Latin", value: BASIC },
  { label: "Latin-1", value: LATIN1 },
  { label: "Punctuation", value: PUNCTUATION },
  { label: "Greek", value: GREEK },
  { label: "Cyrillic", value: CYRILLIC },
  { label: "Math", value: MATH },
  { label: "Currency", value: CURRENCY },
];

type Preview = { family: string };

export default function FontSubsetter() {
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<FontInfo | null>(null);
  const [text, setText] = useState(BASIC);
  const [result, setResult] = useState<FontSubset | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const face = useRef<FontFace | null>(null);
  const previewUrl = useRef("");

  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      if (face.current) document.fonts.delete(face.current);
    },
    [],
  );

  const chars = useMemo(() => uniqueCharacters(text), [text]);
  const outputName = file ? subsetName(file.name) : "font-subset.ttf";
  const css = result ? fontFaceCss(result.family, outputName) : "";

  function clearPreview() {
    if (previewUrl.current) {
      URL.revokeObjectURL(previewUrl.current);
      previewUrl.current = "";
    }
    if (face.current) {
      document.fonts.delete(face.current);
      face.current = null;
    }
    setPreview(null);
  }

  async function addFile(files: File[]) {
    const next = files[0];
    if (!next) return;
    setError("");
    setResult(null);
    clearPreview();
    try {
      const facts = await readFontInfo(next);
      setFile(next);
      setInfo(facts);
    } catch (cause) {
      setFile(null);
      setInfo(null);
      setError(cause instanceof Error ? cause.message : "This font could not be read.");
    }
  }

  async function run() {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    try {
      const output = await subsetFont(file, text);
      setResult(output);
      clearPreview();
      const url = URL.createObjectURL(output.blob);
      try {
        const loaded = new FontFace(`subset-preview-${Date.now()}`, `url(${url})`);
        await loaded.load();
        face.current = loaded;
        document.fonts.add(loaded);
        previewUrl.current = url;
        setPreview({ family: loaded.family });
      } catch {
        URL.revokeObjectURL(url);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The font could not be subset.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setFile(null);
    setInfo(null);
    setResult(null);
    setError("");
    clearPreview();
  }

  const sample = uniqueCharacters(text).slice(0, 80).join("") || "Aa Bb Cc 123";

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept=".ttf,.otf,.woff"
        onFiles={addFile}
        compact={Boolean(file)}
        title="Drop a font or paste here"
        hint="TTF, OTF, WOFF"
      />

      {info && file ? (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-bg p-3">
              <p className="font-mono text-sm text-ink">{info.family}</p>
              <p className="mt-0.5 text-[11px] text-muted">{info.style}</p>
            </div>
            <Stats
              items={[
                { label: "file", value: formatBytes(info.size) },
                { label: "input", value: info.format.toUpperCase() },
              ]}
            />
          </div>

          <div className="mt-4">
            <Field label="Characters to keep" hint={`${chars.length} unique`}>
              <textarea
                className="field min-h-28 resize-y font-mono text-xs leading-relaxed"
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  setResult(null);
                  clearPreview();
                }}
                aria-label="Characters to keep"
                spellCheck={false}
              />
            </Field>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="btn px-2 py-1 text-[11px]"
                onClick={() => {
                  setText(preset.value);
                  setResult(null);
                  clearPreview();
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void run()}
              disabled={busy || !chars.length}
            >
              {busy ? "Trimming…" : "Trim font"}
            </button>
            <button type="button" className="btn" onClick={reset}>
              Start over
            </button>
          </div>

          {preview ? (
            <div className="mt-4 rounded-xl border border-line bg-bg p-4">
              <span className="label">Preview</span>
              <p className="mt-2 break-words text-2xl leading-relaxed text-ink" style={{ fontFamily: preview.family }}>
                {sample}
              </p>
            </div>
          ) : null}

          {result ? (
            <div className="mt-4 rounded-xl border border-accent/25 bg-accent/[0.04] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-ink">Ready</p>
                  <p className="mt-1 text-[11px] text-muted">
                    {formatBytes(result.size)} · TTF
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => downloadBlob(result.blob, outputName)}
                >
                  Download
                </button>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="label">CSS</span>
                <CopyButton value={css} label="Copy CSS" />
              </div>
              <pre className="mt-2 overflow-auto rounded-lg border border-line bg-bg p-3 font-mono text-[11px] leading-relaxed text-muted">
                {css}
              </pre>
            </div>
          ) : null}
        </>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
