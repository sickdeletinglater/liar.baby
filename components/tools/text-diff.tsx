"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Stats } from "@/components/ui";
import { cn, downloadText, formatBytes } from "@/lib/utils";

type DiffLine =
  | { type: "same"; text: string; oldLine: number; newLine: number }
  | { type: "del"; text: string; oldLine: number }
  | { type: "add"; text: string; newLine: number };

const MAX_CELLS = 4_000_000;

function diffMiddle(a: string[], b: string[], offset: number): DiffLine[] {
  const n = a.length;
  const m = b.length;
  const out: DiffLine[] = [];

  if ((n + 1) * (m + 1) > MAX_CELLS) {
    for (let index = 0; index < n; index++) {
      out.push({ type: "del", text: a[index], oldLine: offset + index + 1 });
    }
    for (let index = 0; index < m; index++) {
      out.push({ type: "add", text: b[index], newLine: offset + index + 1 });
    }
    return out;
  }

  const width = m + 1;
  const lcs = new Int32Array((n + 1) * width);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i * width + j] =
        a[i] === b[j]
          ? lcs[(i + 1) * width + j + 1] + 1
          : Math.max(lcs[(i + 1) * width + j], lcs[i * width + j + 1]);
    }
  }

  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ type: "same", text: a[i], oldLine: offset + i + 1, newLine: offset + j + 1 });
      i++;
      j++;
    } else if (lcs[(i + 1) * width + j] >= lcs[i * width + j + 1]) {
      out.push({ type: "del", text: a[i], oldLine: offset + i + 1 });
      i++;
    } else {
      out.push({ type: "add", text: b[j], newLine: offset + j + 1 });
      j++;
    }
  }
  while (i < n) {
    out.push({ type: "del", text: a[i], oldLine: offset + i + 1 });
    i++;
  }
  while (j < m) {
    out.push({ type: "add", text: b[j], newLine: offset + j + 1 });
    j++;
  }
  return out;
}

function diffSequences(a: string[], b: string[]): DiffLine[] {
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head++;

  let tail = 0;
  while (
    tail < a.length - head &&
    tail < b.length - head &&
    a[a.length - 1 - tail] === b[b.length - 1 - tail]
  ) {
    tail++;
  }

  const out: DiffLine[] = [];
  for (let index = 0; index < head; index++) {
    out.push({ type: "same", text: a[index], oldLine: index + 1, newLine: index + 1 });
  }
  out.push(...diffMiddle(a.slice(head, a.length - tail), b.slice(head, b.length - tail), head));
  for (let index = 0; index < tail; index++) {
    const oldIndex = a.length - tail + index;
    const newIndex = b.length - tail + index;
    out.push({
      type: "same",
      text: a[oldIndex],
      oldLine: oldIndex + 1,
      newLine: newIndex + 1,
    });
  }
  return out;
}

function diffLines(before: string, after: string): DiffLine[] {
  if (!before && !after) return [];
  return diffSequences(before.split("\n"), after.split("\n"));
}

function diffPatch(diff: DiffLine[]): string {
  return diff
    .map((line) => {
      if (line.type === "add") return `+ ${line.text}`;
      if (line.type === "del") return `- ${line.text}`;
      return `  ${line.text}`;
    })
    .join("\n");
}

function bytesOf(text: string): number {
  return new TextEncoder().encode(text).length;
}

export default function TextDiff() {
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");

  const diff = useMemo(() => diffLines(before, after), [before, after]);
  const patch = diffPatch(diff);
  const empty = !before && !after;
  const added = diff.filter((line) => line.type === "add").length;
  const removed = diff.filter((line) => line.type === "del").length;
  const same = diff.filter((line) => line.type === "same").length;

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Original">
          <textarea
            className="field min-h-48 resize-y font-mono text-xs leading-relaxed"
            value={before}
            onChange={(event) => setBefore(event.target.value)}
            placeholder="Paste the first version."
            aria-label="Original text"
            spellCheck={false}
          />
        </Field>
        <Field label="Changed">
          <textarea
            className="field min-h-48 resize-y font-mono text-xs leading-relaxed"
            value={after}
            onChange={(event) => setAfter(event.target.value)}
            placeholder="Paste the changed version."
            aria-label="Changed text"
            spellCheck={false}
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn px-3 py-1.5 text-xs"
          onClick={() => {
            setBefore(after);
            setAfter(before);
          }}
          disabled={empty}
        >
          Swap
        </button>
        <button
          type="button"
          className="btn px-3 py-1.5 text-xs"
          onClick={() => {
            setBefore("");
            setAfter("");
          }}
          disabled={empty}
        >
          Clear
        </button>
        <div className="ml-auto flex flex-wrap gap-2">
          <CopyButton value={patch} label="Copy" className="px-3 py-1.5 text-xs" />
          <button
            type="button"
            className="btn px-3 py-1.5 text-xs"
            onClick={() => downloadText(patch, "changes.patch", "text/x-diff")}
            disabled={!patch}
          >
            Download
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "original", value: before ? formatBytes(bytesOf(before)) : "—" },
            { label: "changed", value: after ? formatBytes(bytesOf(after)) : "—" },
          ]}
        />
        <div className="flex gap-3 font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="text-emerald-300">+{added}</span>
          <span className="text-red-300">-{removed}</span>
          <span className="text-muted">={same}</span>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-line bg-bg">
        {empty ? (
          <p className="px-4 py-10 text-center text-sm text-muted">
            Add text to both sides to compare.
          </p>
        ) : diff.length ? (
          <div className="max-h-[32rem] overflow-auto">
            {diff.map((line, index) => (
              <div
                key={`${line.type}-${index}`}
                className={cn(
                  "grid grid-cols-[2.5rem_2.5rem_minmax(0,1fr)] gap-2 border-b border-line/60 px-3 py-1.5 font-mono text-xs leading-relaxed last:border-0",
                  line.type === "add"
                    ? "bg-emerald-400/[0.06] text-emerald-200"
                    : line.type === "del"
                      ? "bg-red-400/[0.06] text-red-200"
                      : "text-muted",
                )}
              >
                <span className="select-none text-right text-muted/50">
                  {line.type === "add" ? "" : line.oldLine}
                </span>
                <span className="select-none text-right text-muted/50">
                  {line.type === "del" ? "" : line.newLine}
                </span>
                <span className="whitespace-pre-wrap break-words">{line.text || " "}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="px-4 py-10 text-center text-sm text-muted">The two texts are identical.</p>
        )}
      </div>

    </div>
  );
}
