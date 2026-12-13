"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CopyButton, Segmented, Stats } from "@/components/ui";
import { cn, downloadBlob } from "@/lib/utils";

const STORAGE_KEY = "liar-scratchpad";

const SAMPLE = `# A quiet place to write

A simple place to write.

- **Markdown** preview
- Word and line counts
- Copy or download the file

> Keep it simple.

[liar.baby](https://liar.baby)`;

function inline(text: string, prefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let at = 0;
  let index = 0;
  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > at) nodes.push(text.slice(at, start));
    const token = match[0];
    const key = `${prefix}-${index}`;
    if (token.startsWith("`")) {
      nodes.push(
        <code key={key} className="rounded bg-white/[0.07] px-1 py-0.5 font-mono text-[0.9em] text-accent-2">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("**")) {
      nodes.push(<strong key={key} className="font-semibold text-ink">{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("*")) {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    } else {
      const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      const href = link?.[2] ?? "";
      const safe = /^(https?:\/\/|mailto:|\/|#)/.test(href);
      nodes.push(
        safe ? (
          <a
            key={key}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noreferrer" : undefined}
            className="text-accent-2 underline decoration-accent/40 underline-offset-2 hover:text-ink"
          >
            {link?.[1]}
          </a>
        ) : (
          <span key={key}>{link?.[1]}</span>
        ),
      );
    }
    at = start + token.length;
    index += 1;
  }
  if (at < text.length) nodes.push(text.slice(at));
  return nodes;
}

function renderMarkdown(text: string): ReactNode[] {
  const lines = text.split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;
  let key = 0;

  while (index < lines.length) {
    const line = lines[index] ?? "";
    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const code: string[] = [];
      index += 1;
      while (index < lines.length && !(lines[index] ?? "").startsWith("```")) {
        code.push(lines[index] ?? "");
        index += 1;
      }
      index += 1;
      blocks.push(
        <pre key={`code-${key++}`} className="overflow-x-auto rounded-xl border border-line bg-bg p-4 font-mono text-xs leading-relaxed">
          <code>{code.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1]?.length ?? 1;
      const content = heading[2] ?? "";
      const Tag = `h${level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
      const size =
        level === 1
          ? "text-2xl"
          : level === 2
            ? "text-xl"
            : level === 3
              ? "text-lg"
              : "text-base";
      blocks.push(
        <Tag key={`h-${key++}`} className={cn("font-semibold leading-tight text-ink", size)}>
          {inline(content, `h-${key}`)}
        </Tag>,
      );
      index += 1;
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      blocks.push(<hr key={`hr-${key++}`} className="border-line" />);
      index += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      const quote: string[] = [];
      while (index < lines.length && (lines[index] ?? "").startsWith("> ")) {
        quote.push((lines[index] ?? "").slice(2));
        index += 1;
      }
      blocks.push(
        <blockquote key={`quote-${key++}`} className="border-l-2 border-accent/50 pl-4 text-muted">
          {inline(quote.join(" "), `quote-${key}`)}
        </blockquote>,
      );
      continue;
    }

    if (/^[-*+] /.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^[-*+] /.test(lines[index] ?? "")) {
        items.push((lines[index] ?? "").slice(2));
        index += 1;
      }
      blocks.push(
        <ul key={`ul-${key++}`} className="list-disc space-y-1 pl-5">
          {items.map((item, itemIndex) => (
            <li key={`${item}-${itemIndex}`}>{inline(item, `ul-${key}-${itemIndex}`)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\. /.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\. /.test(lines[index] ?? "")) {
        items.push((lines[index] ?? "").replace(/^\d+\. /, ""));
        index += 1;
      }
      blocks.push(
        <ol key={`ol-${key++}`} className="list-decimal space-y-1 pl-5">
          {items.map((item, itemIndex) => (
            <li key={`${item}-${itemIndex}`}>{inline(item, `ol-${key}-${itemIndex}`)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    const paragraph: string[] = [line];
    index += 1;
    while (
      index < lines.length &&
      (lines[index] ?? "").trim() &&
      !/^(#{1,6} |```|[-*+] |\d+\. |> |---)/.test(lines[index] ?? "")
    ) {
      paragraph.push(lines[index] ?? "");
      index += 1;
    }
    blocks.push(
      <p key={`p-${key++}`}>
        {inline(paragraph.join(" "), `p-${key}`)}
      </p>,
    );
  }

  return blocks;
}

export default function TextScratchpad() {
  const [text, setText] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<"write" | "split" | "preview">("split");

  useEffect(() => {
    try {
      setText(localStorage.getItem(STORAGE_KEY) ?? "");
    } catch {
      setText("");
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      if (text) localStorage.setItem(STORAGE_KEY, text);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, [loaded, text]);

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lines = text ? text.split("\n").length : 0;

  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="View"
          value={view}
          onChange={setView}
          options={[
            { value: "write", label: "Write" },
            { value: "split", label: "Split" },
            { value: "preview", label: "Preview" },
          ]}
        />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={() => setText(SAMPLE)}>
            Sample
          </button>
          <button type="button" className="btn" onClick={() => setText("")}>
            Clear
          </button>
          <CopyButton value={text} label="Copy" />
          <button
            type="button"
            className="btn btn-primary"
            disabled={!text}
            onClick={() => downloadBlob(new Blob([text], { type: "text/markdown;charset=utf-8" }), "scratchpad.md")}
          >
            Download
          </button>
        </div>
      </div>

      <div className={cn("grid gap-4", view === "split" && "lg:grid-cols-2")}>
        {view !== "preview" ? (
          <textarea
            aria-label="Scratchpad"
            className="field min-h-[420px] resize-y font-mono text-sm leading-relaxed"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write in Markdown."
            spellCheck={false}
          />
        ) : null}
        {view !== "write" ? (
          <div className="min-h-[420px] overflow-auto rounded-xl border border-line bg-bg/55 p-5">
            {text.trim() ? (
              <div className="space-y-4 text-sm leading-relaxed text-ink/90">{renderMarkdown(text)}</div>
            ) : (
              <p className="text-sm text-muted">The preview appears here.</p>
            )}
          </div>
        ) : null}
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "words", value: String(words) },
            { label: "characters", value: String(text.length) },
            { label: "lines", value: String(lines) },
            { label: "saved", value: loaded ? "yes" : "…" },
          ]}
        />
      </div>

    </div>
  );
}
