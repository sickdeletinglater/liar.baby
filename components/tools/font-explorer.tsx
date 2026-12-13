"use client";

import { useEffect, useRef, useState } from "react";
import { CopyButton, DropZone, Field, Note, Stats } from "@/components/ui";
import {
  cssUsage,
  fileSummary,
  loadFontFile,
  releaseFont,
  tableDescription,
  type LoadedFont,
} from "@/lib/typography/font-file";
import { baseName, formatBytes } from "@/lib/utils";

const DEFAULT_PREVIEW = "The quick brown fox jumps over the lazy dog";
const SIZES = [12, 14, 16, 18, 24, 32, 48, 64, 96];

export default function FontExplorer() {
  const [font, setFont] = useState<LoadedFont | null>(null);
  const [preview, setPreview] = useState(DEFAULT_PREVIEW);
  const [error, setError] = useState("");
  const loaded = useRef<LoadedFont | null>(null);

  useEffect(
    () => () => {
      if (loaded.current) {
        releaseFont(loaded.current);
        loaded.current = null;
      }
    },
    [],
  );

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    if (loaded.current) {
      releaseFont(loaded.current);
      loaded.current = null;
      setFont(null);
    }
    try {
      const next = await loadFontFile(file);
      loaded.current = next;
      setFont(next);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The font could not be loaded.");
    }
  }

  function reset() {
    if (loaded.current) releaseFont(loaded.current);
    loaded.current = null;
    setFont(null);
    setError("");
  }

  const family = font?.facts?.family ?? (font ? baseName(font.fileName) : "");
  const style = font?.facts?.style ?? "Regular";
  const css = font ? cssUsage(family, font.fileName, font.format) : "";

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept=".ttf,.otf,.woff,.woff2"
        onFiles={addFile}
        compact={Boolean(font)}
        title="Drop a font or paste here"
        hint="TTF, OTF, WOFF, WOFF2"
      />

      {font ? (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-lg font-semibold text-ink">{family}</p>
              <p className="text-xs text-muted">{style} · {fileSummary(font)}</p>
            </div>
            <div className="flex gap-2">
              <CopyButton value={css} label="Copy CSS" />
              <button type="button" className="btn" onClick={reset}>
                Start over
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_260px]">
            <div className="rounded-xl border border-line bg-bg p-5">
              <Field label="Preview text">
                <input
                  className="field"
                  value={preview}
                  onChange={(event) => setPreview(event.target.value)}
                  aria-label="Preview text"
                />
              </Field>
              <div className="mt-4 space-y-2" style={{ fontFamily: font.cssFamily }}>
                {SIZES.map((size) => (
                  <div key={size} className="flex items-baseline gap-3">
                    <span className="w-8 shrink-0 font-mono text-[10px] text-muted">
                      {size}
                    </span>
                    <p className="min-w-0 break-words text-ink" style={{ fontSize: `${size}px` }}>
                      {preview || DEFAULT_PREVIEW}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <Stats
                items={[
                  { label: "glyphs", value: font.facts ? String(font.facts.glyphCount) : "—" },
                  { label: "units", value: font.facts ? String(font.facts.unitsPerEm) : "—" },
                  { label: "format", value: font.format },
                  { label: "size", value: formatBytes(font.fileSize) },
                ]}
              />
              {font.facts?.tables.length ? (
                <details className="rounded-xl border border-line bg-bg p-3">
                  <summary className="cursor-pointer text-xs text-ink">
                    {font.facts.tables.length} tables
                  </summary>
                  <ul className="mt-2 space-y-1">
                    {font.facts.tables.map((table) => (
                      <li key={table} className="flex justify-between gap-2 font-mono text-[10px]">
                        <span className="text-ink/90">{table}</span>
                        <span className="text-right text-muted">{tableDescription(table)}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
              <div className="space-y-1.5">
                <span className="label">CSS</span>
                <pre className="max-h-52 overflow-auto rounded-xl border border-line bg-bg p-3 font-mono text-[10px] leading-relaxed text-muted">
                  {css}
                </pre>
              </div>
            </div>
          </div>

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
