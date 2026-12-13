"use client";

import { useMemo, useState } from "react";
import { CopyButton, Note, Stats } from "@/components/ui";
import { cleanInvisible, codeLabel, findInvisible } from "@/lib/text/invisible";
import { downloadText } from "@/lib/utils";

const SAMPLE = "Pasted\u200b from\u00a0a website with\u00ad hidden marks.";

export default function InvisibleCharacters() {
  const [text, setText] = useState(SAMPLE);

  const hits = useMemo(() => findInvisible(text), [text]);
  const cleaned = useMemo(() => cleanInvisible(text), [text]);
  const hidden = hits.reduce((total, hit) => total + hit.count, 0);
  const remaining = findInvisible(cleaned).length;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">Text</span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn"
            onClick={() => setText(cleaned)}
            disabled={!text || !hidden}
          >
            Clean in editor
          </button>
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => setText(SAMPLE)}
          >
            Sample
          </button>
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => setText("")}
            disabled={!text}
          >
            Clear
          </button>
        </div>
      </div>

      <textarea
        className="field mt-1.5 min-h-40 resize-y font-mono text-xs leading-relaxed"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Paste text from a PDF, a website or a chat."
        aria-label="Text to inspect"
      />

      <div className="mt-4">
        <Stats
          items={[
            { label: "characters", value: String([...text].length) },
            { label: "hidden", value: String(hidden) },
            { label: "kinds", value: String(hits.length) },
            { label: "left after clean", value: String(hidden ? remaining : 0) },
          ]}
        />
      </div>

      <div className="mt-5">
        <p className="label">Found</p>
        {hits.length ? (
          <div className="mt-2 divide-y divide-line border-y border-line">
            {hits.map((hit) => (
              <div key={hit.code} className="flex items-center gap-3 py-2">
                <span className="w-20 shrink-0 font-mono text-[11px] text-muted">{codeLabel(hit.code)}</span>
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink/90">{hit.label}</span>
                <span className="font-mono text-[11px] tabular-nums text-muted">×{hit.count}</span>
                <CopyButton value={hit.char} label="Copy" className="px-2 py-1 text-[11px]" />
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-[13px] text-muted">No hidden characters found.</p>
        )}
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="label">Cleaned</span>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn px-2 py-1 text-[11px]"
              onClick={() => downloadText(cleaned, "cleaned.txt")}
              disabled={!cleaned}
            >
              Download
            </button>
            <CopyButton value={cleaned} className="px-2 py-1 text-[11px]" />
          </div>
        </div>
        <pre className="mt-1.5 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-ink/90">
          {cleaned || <span className="text-muted">—</span>}
        </pre>
      </div>

      {hidden > 0 && remaining > 0 ? (
        <div className="mt-4">
          <Note>Some marks are inside emoji or script sequences. Check the cleaned text before you use it.</Note>
        </div>
      ) : null}
    </div>
  );
}
