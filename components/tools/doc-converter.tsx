"use client";

import { useState } from "react";
import { Check, CopyButton, DropZone, Field, Note, Segmented, Stats } from "@/components/ui";
import {
  convertDocument,
  detectDocFormat,
  docFormats,
  type DocFormat,
} from "@/lib/text/document";
import { downloadText } from "@/lib/utils";

const SAMPLE = `# A small document

This is **Markdown** with a [link](https://example.com) and some \`inline code\`.

## A list

- First item
- Second item with *emphasis*
- Third item

> A quote looks like this.

\`\`\`js
const ready = true;
\`\`\`
`;

export default function DocConverter() {
  const [text, setText] = useState(SAMPLE);
  const [from, setFrom] = useState<DocFormat>("markdown");
  const [to, setTo] = useState<DocFormat>("html");
  const [standalone, setStandalone] = useState(false);
  const [view, setView] = useState<"preview" | "source">("preview");
  const [error, setError] = useState("");

  const output = (() => {
    try {
      return convertDocument(text, from, to, standalone);
    } catch (cause) {
      return cause instanceof Error ? cause.message : "The document could not be converted.";
    }
  })();
  const previewHtml =
    to === "html" ? convertDocument(text, from, "html", false) : "";

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    try {
      const content = await file.text();
      setText(content);
      setFrom(detectDocFormat(file.name));
      setView("preview");
      setError("");
    } catch {
      setError("This file could not be read as text.");
    }
  }

  function download() {
    const extension = to === "markdown" ? "md" : to === "html" ? "html" : "txt";
    const type = to === "html" ? "text/html" : to === "markdown" ? "text/markdown" : "text/plain";
    downloadText(output, `converted.${extension}`, type);
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept=".md,.markdown,.html,.htm,.txt,text/markdown,text/html,text/plain"
        onFiles={addFile}
        compact
        title="Drop a document or paste here"
        hint="Markdown, HTML, text"
      />

      <div className="mt-5 grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <Field label="From">
          <select
            className="field"
            value={from}
            onChange={(event) => setFrom(event.target.value as DocFormat)}
          >
            {docFormats.map((format) => (
              <option key={format.value} value={format.value}>
                {format.label}
              </option>
            ))}
          </select>
        </Field>
        <span className="hidden pb-2 text-center text-muted sm:block">to</span>
        <Field label="To">
          <select
            className="field"
            value={to}
            onChange={(event) => setTo(event.target.value as DocFormat)}
          >
            {docFormats.map((format) => (
              <option key={format.value} value={format.value}>
                {format.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {to === "html" ? (
        <div className="mt-4">
          <Check
            label="Standalone HTML"
            checked={standalone}
            onChange={setStandalone}
          />
        </div>
      ) : null}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="label">Source</span>
            <span className="font-mono text-[10px] text-muted">
              {text.length} chars
            </span>
          </div>
          <textarea
            className="field min-h-[340px] resize-y font-mono text-[12px] leading-relaxed"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setError("");
            }}
            spellCheck={false}
            aria-label="Source document"
          />
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="label">Result</span>
            <div className="flex flex-wrap gap-2">
              {to === "html" ? (
                <Segmented
                  label="Result view"
                  value={view}
                  onChange={setView}
                  options={[
                    { value: "preview", label: "Preview" },
                    { value: "source", label: "Source" },
                  ]}
                />
              ) : null}
              <CopyButton value={output} />
              <button type="button" className="btn" onClick={download}>
                Download
              </button>
            </div>
          </div>

          {to === "html" && view === "preview" ? (
            <div
              className="min-h-[340px] overflow-auto rounded-xl border border-line bg-bg p-4 text-sm leading-relaxed text-ink/90 [&_a]:text-accent [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-accent/40 [&_blockquote]:pl-3 [&_blockquote]:text-muted [&_code]:rounded [&_code]:bg-panel-2 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_h1]:mb-3 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:font-semibold [&_hr]:my-4 [&_hr]:border-line [&_img]:max-w-full [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_p]:mb-3 [&_pre]:overflow-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-line [&_pre]:bg-panel [&_pre]:p-3 [&_pre]:text-xs"
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
          ) : (
            <pre className="min-h-[340px] overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-4 font-mono text-[12px] leading-relaxed text-ink/90">
              {output}
            </pre>
          )}
        </div>
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "input", value: `${text.split(/\s+/).filter(Boolean).length} words` },
            { label: "output", value: `${output.length} chars` },
            { label: "format", value: `${from} → ${to}` },
          ]}
        />
      </div>

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
