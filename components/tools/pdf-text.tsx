"use client";

import { useState } from "react";
import { CopyButton, DropZone, Note, Stats } from "@/components/ui";
import { extractPdfText, type TextPage } from "@/lib/pdf/ops";
import { downloadText } from "@/lib/utils";

export default function PdfText() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<TextPage[]>([]);
  const [chars, setChars] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addFile(files: File[]) {
    const next = files[0];
    if (!next) return;
    setBusy(true);
    setError("");
    setPages([]);
    setFile(next);
    try {
      const result = await extractPdfText(next);
      setPages(result.pages);
      setChars(result.chars);
      if (!result.chars) setError("This PDF holds no selectable text. It may be a scan.");
    } catch {
      setError("This PDF could not be read. It may be encrypted or damaged.");
    } finally {
      setBusy(false);
    }
  }

  const allText = pages.map((page) => `--- Page ${page.number} ---\n${page.text}`).join("\n\n");

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept="application/pdf,.pdf"
        onFiles={(files) => void addFile(files)}
        compact={Boolean(file)}
        title="Drop a PDF or paste here"
        hint="PDF"
      />

      {busy ? <p className="mt-4 text-sm text-muted">Reading the pages…</p> : null}

      {pages.length ? (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "pages", value: String(pages.length) },
                { label: "characters", value: chars.toLocaleString("en-GB") },
              ]}
            />
            <div className="flex gap-2">
              <CopyButton value={allText} label="Copy all" />
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => downloadText(allText, `${file?.name.replace(/\.pdf$/i, "") || "document"}.txt`)}
              >
                Download .txt
              </button>
            </div>
          </div>

          <div className="mt-4 max-h-[560px] space-y-3 overflow-y-auto pr-1">
            {pages.map((page) => (
              <section key={page.number} className="rounded-xl border border-line bg-bg p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="label">Page {page.number}</span>
                  <CopyButton value={page.text} className="btn-ghost px-2 py-1 text-[11px]" />
                </div>
                <pre className="mt-1.5 whitespace-pre-wrap break-words text-[12.5px] leading-relaxed text-ink/90">
                  {page.text || "(no text on this page)"}
                </pre>
              </section>
            ))}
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
