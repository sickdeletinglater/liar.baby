"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton, Stats } from "@/components/ui";
import { inspectText, type CodePointInfo } from "@/lib/text/unicode";
import { loadUnicodeNames, type UnicodeNames } from "@/lib/text/unicode-names";

const SAMPLE = "Aa ✓ 😀";

function rows(info: CodePointInfo): { label: string; value: string }[] {
  return [
    { label: "Code point", value: `U+${info.hex}` },
    { label: "Decimal", value: String(info.code) },
    { label: "Category", value: info.category },
    { label: "Script", value: info.script },
    { label: "UTF-8", value: info.utf8 },
    { label: "UTF-16", value: info.utf16 },
    { label: "HTML", value: info.html },
    { label: "CSS", value: info.css },
    { label: "JavaScript", value: info.js },
  ];
}

export default function UnicodeInspector() {
  const [text, setText] = useState(SAMPLE);
  const [names, setNames] = useState<UnicodeNames>();

  useEffect(() => {
    let active = true;
    void loadUnicodeNames().then((loaded) => {
      if (active) setNames(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const infos = useMemo(() => inspectText(text, names), [text, names]);
  const utf8Bytes = useMemo(() => new TextEncoder().encode(text).length, [text]);
  const graphemes = useMemo(
    () => Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)).length,
    [text],
  );
  const json = useMemo(
    () =>
      JSON.stringify(
        infos.map((info) => ({
          char: info.char,
          codePoint: `U+${info.hex}`,
          decimal: info.code,
          name: info.name,
          block: info.block,
          category: info.category,
          script: info.script,
          utf8: info.utf8,
          utf16: info.utf16,
        })),
        null,
        2,
      ),
    [infos],
  );

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">Text to inspect</span>
        <div className="flex gap-2">
          <button type="button" className="btn px-2 py-1 text-[11px]" onClick={() => setText(SAMPLE)}>
            Sample
          </button>
          <button
            type="button"
            className="btn px-2 py-1 text-[11px]"
            onClick={() => setText("")}
            disabled={!text}
          >
            Clear
          </button>
        </div>
      </div>

      <textarea
        className="field mt-2 min-h-24 resize-y font-mono text-sm leading-relaxed"
        value={text}
        onChange={(event) => setText(event.target.value)}
        aria-label="Text to inspect"
        spellCheck={false}
        placeholder="Type or paste characters…"
      />

      <div className="mt-4">
        <Stats
          items={[
            { label: "graphemes", value: String(graphemes) },
            { label: "code points", value: String(infos.length) },
            { label: "UTF-8", value: `${utf8Bytes} B` },
          ]}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <CopyButton value={json} label="Copy JSON" />
        {!names ? <span className="text-[11px] text-muted">Loading…</span> : null}
      </div>

      {infos.length ? (
        <div className="mt-4 space-y-3">
          {infos.map((info, index) => (
            <article key={`${info.code}-${index}`} className="rounded-xl border border-line bg-bg p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/[0.08] text-3xl text-ink">
                    {info.char}
                  </span>
                  <div className="min-w-0">
                    <h3 className="break-words text-sm font-medium text-ink">{info.name}</h3>
                    <p className="mt-0.5 break-words text-[11px] text-muted">
                      {info.block} · U+{info.hex}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <CopyButton value={info.char} label="Copy character" />
                  <CopyButton value={`U+${info.hex}`} label="Copy code" />
                </div>
              </div>

              <dl className="mt-4 grid gap-x-5 gap-y-2 sm:grid-cols-2">
                {rows(info).map((row) => (
                  <div key={row.label} className="flex min-w-0 items-baseline justify-between gap-3 border-b border-line/60 pb-1">
                    <dt className="shrink-0 text-[11px] text-muted">{row.label}</dt>
                    <dd className="min-w-0 break-all text-right font-mono text-[11px] text-ink/90">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-5 rounded-xl border border-line bg-bg p-3 text-xs text-muted">
          Type a character to inspect it.
        </p>
      )}

    </div>
  );
}
