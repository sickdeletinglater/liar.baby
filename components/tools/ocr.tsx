"use client";

import { useState } from "react";
import { CopyButton, DropZone, Note, Segmented, Stats } from "@/components/ui";
import { loadPdf } from "@/lib/pdf/core";
import { renderPagePreview } from "@/lib/pdf/extra";
import { downloadText, formatBytes } from "@/lib/utils";

type Mode = "image" | "pdf";
type Page = { label: string; text: string };

const LANGUAGES = [
  { value: "eng", label: "English" },
  { value: "deu", label: "German" },
  { value: "fra", label: "French" },
  { value: "spa", label: "Spanish" },
  { value: "ita", label: "Italian" },
  { value: "por", label: "Portuguese" },
  { value: "nld", label: "Dutch" },
  { value: "swe", label: "Swedish" },
  { value: "pol", label: "Polish" },
  { value: "tur", label: "Turkish" },
];

const MAX_PDF_PAGES = 30;

export default function Ocr() {
  const [mode, setMode] = useState<Mode>("image");
  const [language, setLanguage] = useState("eng");
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [pages, setPages] = useState<Page[]>([]);
  const [status, setStatus] = useState("");
  const [percent, setPercent] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function reset() {
    setPages([]);
    setStatus("");
    setPercent(0);
    setError("");
  }

  async function addFile(files: File[]) {
    const next = files[0];
    if (!next) return;
    setFile(next);
    setImageUrl("");
    reset();
    if (mode === "image") {
      if (!next.type.startsWith("image/")) {
        setError("Use a PNG, JPG or WebP image, or switch to PDF.");
        return;
      }
      setImageUrl(URL.createObjectURL(next));
      return;
    }
    if (!/pdf/i.test(next.type) && !/\.pdf$/i.test(next.name)) {
      setError("Use a PDF file, or switch to Image.");
    }
  }

  async function run() {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    setPages([]);
    setPercent(0);
    setStatus("Starting the engine…");

    let urls: { label: string; url: string }[] = [];
    try {
      if (mode === "image") {
        if (!imageUrl) throw new Error("Add an image first.");
        urls = [{ label: "Image", url: imageUrl }];
      } else {
        setStatus("Drawing the pages…");
        const doc = await loadPdf(file);
        const count = Math.min(doc.getPageCount(), MAX_PDF_PAGES);
        for (let number = 1; number <= count; number += 1) {
          const page = await renderPagePreview(
            new Uint8Array(await file.arrayBuffer()),
            number,
            1800,
          );
          urls.push({ label: `Page ${number}`, url: page.url });
        }
        if (!urls.length) throw new Error("This PDF has no pages.");
      }
    } catch (cause) {
      setBusy(false);
      setStatus("");
      setError(cause instanceof Error ? cause.message : "The file could not be read.");
      return;
    }

    const Tesseract = await import("tesseract.js");
    const worker = await Tesseract.createWorker(language, 1, {
      logger: (message) => {
        const label = String(message.status ?? "").replace(/_/g, " ");
        if (label) setStatus(label.charAt(0).toUpperCase() + label.slice(1));
        if (typeof message.progress === "number") setPercent(Math.round(message.progress * 100));
      },
    }).catch((cause: unknown) => {
      setError(
        cause instanceof Error && /fetch|network/i.test(cause.message)
          ? "The text engine could not download its language data. Check your connection and try again."
          : "The text engine could not start. Check your connection and try again.",
      );
      return null;
    });

    if (!worker) {
      setBusy(false);
      setStatus("");
      return;
    }

    const found: Page[] = [];
    try {
      for (const item of urls) {
        setStatus(`Reading ${item.label.toLowerCase()}…`);
        const result = await worker.recognize(item.url);
        found.push({ label: item.label, text: result.data.text.trim() });
        setPages([...found]);
        setPercent(Math.round(((found.length - 0.001) / urls.length) * 100));
      }
      if (!found.some((page) => page.text)) {
        setError("No text was found. Try a sharper image or a larger crop.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The text could not be read.");
    } finally {
      await worker.terminate().catch(() => undefined);
      setBusy(false);
      setStatus("");
      setPercent(0);
    }
  }

  const allText = pages
    .map((page) => `--- ${page.label} ---\n${page.text}`)
    .join("\n\n")
    .trim();

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Source"
          value={mode}
          onChange={(value) => {
            setMode(value);
            setFile(null);
            setImageUrl("");
            reset();
          }}
          options={[
            { value: "image", label: "Image" },
            { value: "pdf", label: "PDF" },
          ]}
        />
        <label className="flex items-center gap-2 text-[12px] text-muted">
          Language
          <select
            className="field w-auto py-1 text-[12px]"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            {LANGUAGES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4">
        <DropZone
          accept={mode === "image" ? "image/*" : "application/pdf,.pdf"}
          onFiles={(files) => void addFile(files)}
          compact={Boolean(file)}
          title={mode === "image" ? "Drop a scan or a photo" : "Drop a scanned PDF"}
          hint={
            mode === "image"
              ? "PNG, JPG or WebP. Sharp, straight text reads best."
              : `Up to ${MAX_PDF_PAGES} pages are read.`
          }
        />
      </div>

      {imageUrl ? (
        <img
          src={imageUrl}
          alt="Image to read"
          className="mt-3 max-h-[240px] rounded-lg border border-line bg-white object-contain"
        />
      ) : null}

      {file ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Stats
            items={[
              { label: "file", value: file.name },
              { label: "size", value: formatBytes(file.size) },
              { label: "language", value: language },
            ]}
          />
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void run()}>
            {busy ? "Reading…" : "Read the text"}
          </button>
        </div>
      ) : null}

      {busy || status ? (
        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[12px] text-muted">{status || "Working…"}</span>
            <span className="font-mono text-[11px] text-muted">{percent}%</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-bg">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      ) : null}

      {pages.length ? (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "parts", value: String(pages.length) },
                {
                  label: "characters",
                  value: pages.reduce((sum, page) => sum + page.text.length, 0).toLocaleString("en-GB"),
                },
              ]}
            />
            <div className="flex gap-2">
              <CopyButton value={allText} label="Copy all" />
              <button
                type="button"
                className="btn btn-primary"
                disabled={!allText}
                onClick={() =>
                  downloadText(
                    allText,
                    `${(file?.name ?? "text").replace(/\.[^.]+$/, "") || "text"}.txt`,
                  )
                }
              >
                Download .txt
              </button>
            </div>
          </div>

          <div className="mt-4 max-h-[520px] space-y-3 overflow-y-auto pr-1">
            {pages.map((page) => (
              <section key={page.label} className="rounded-xl border border-line bg-bg p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="label">{page.label}</span>
                  <CopyButton value={page.text} className="btn-ghost px-2 py-1 text-[11px]" />
                </div>
                <pre className="mt-1.5 whitespace-pre-wrap break-words text-[12.5px] leading-relaxed text-ink/90">
                  {page.text || "(no text found)"}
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

      <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
        The first run downloads the text engine and the language data for {language}, once. After
        that the browser keeps them. The file is read on your computer and is never uploaded.
      </p>
    </div>
  );
}
