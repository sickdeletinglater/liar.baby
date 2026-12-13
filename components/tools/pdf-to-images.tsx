"use client";

import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import { DropZone, Field, Note, Segmented, Stats } from "@/components/ui";
import { loadPdfJs } from "@/lib/pdf/core";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Format = "png" | "jpeg";

type Page = {
  number: number;
  blob: Blob;
  url: string;
  width: number;
  height: number;
};

export default function PdfToImages() {
  const [name, setName] = useState("");
  const [size, setSize] = useState(0);
  const [pageCount, setPageCount] = useState(0);
  const [pages, setPages] = useState<Page[]>([]);
  const [format, setFormat] = useState<Format>("png");
  const [scale, setScale] = useState(2);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const bytes = useRef<Uint8Array | null>(null);
  const urls = useRef<string[]>([]);
  const run = useRef(0);

  function releasePages() {
    for (const url of urls.current) URL.revokeObjectURL(url);
    urls.current = [];
    setPages([]);
  }

  useEffect(
    () => () => {
      run.current += 1;
      for (const url of urls.current) URL.revokeObjectURL(url);
    },
    [],
  );

  async function convert(input: Uint8Array, atScale: number, as: Format, token: number) {
    releasePages();
    setBusy(true);
    setError("");

    const made: string[] = [];
    try {
      const pdfjs = await loadPdfJs();
      const task = pdfjs.getDocument({ data: input.slice() });
      const pdf = await task.promise;
      setPageCount(pdf.numPages);
      const done: Page[] = [];

      for (let number = 1; number <= pdf.numPages; number++) {
        if (token !== run.current) {
          await task.destroy();
          return;
        }

        const page = await pdf.getPage(number);
        const viewport = page.getViewport({ scale: atScale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(viewport.width));
        canvas.height = Math.max(1, Math.round(viewport.height));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("no canvas");
        if (as === "jpeg") {
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
        }

        await page.render({ canvas, viewport }).promise;
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, as === "png" ? "image/png" : "image/jpeg", 0.92),
        );
        const url = blob ? URL.createObjectURL(blob) : "";
        if (blob && url) {
          made.push(url);
          done.push({ number, blob, url, width: canvas.width, height: canvas.height });
          setPages([...done]);
        }
        canvas.width = 0;
        canvas.height = 0;
        page.cleanup();
      }

      await task.destroy();
    } catch {
      if (token === run.current) {
        setError("The PDF could not be opened. It may be encrypted or damaged.");
      }
    } finally {
      urls.current.push(...made);
      if (token === run.current) setBusy(false);
    }
  }

  function reset() {
    run.current += 1;
    releasePages();
    bytes.current = null;
    setName("");
    setSize(0);
    setPageCount(0);
    setBusy(false);
    setError("");
  }

  async function load(files: File[]) {
    const file = files[0];
    if (!file) return;
    run.current += 1;
    const token = run.current;
    setName(file.name);
    setSize(file.size);
    setPageCount(0);
    releasePages();
    bytes.current = new Uint8Array(await file.arrayBuffer());
    await convert(bytes.current, scale, format, token);
  }

  async function options(next: { format?: Format; scale?: number }) {
    if (next.format) setFormat(next.format);
    if (next.scale) setScale(next.scale);
    if (!bytes.current) return;
    run.current += 1;
    await convert(bytes.current, next.scale ?? scale, next.format ?? format, run.current);
  }

  function downloadOne(page: Page) {
    const ext = format === "png" ? "png" : "jpg";
    downloadBlob(page.blob, `${baseName(name)}-page-${String(page.number).padStart(2, "0")}.${ext}`);
  }

  async function downloadZip() {
    if (!pages.length || busy) return;
    const zip = new JSZip();
    const ext = format === "png" ? "png" : "jpg";
    for (const page of pages) {
      zip.file(`${baseName(name)}-page-${String(page.number).padStart(2, "0")}.${ext}`, page.blob);
    }
    downloadBlob(await zip.generateAsync({ type: "blob" }), `${baseName(name)}-images.zip`);
  }

  const total = pages.reduce((sum, page) => sum + page.blob.size, 0);

  return (
    <div className="card p-5 sm:p-6">
      {!name ? (
        <DropZone
          onFiles={(files) => void load(files)}
          accept="application/pdf,.pdf"
          title="Drop a PDF here"
          hint="or click to choose one"
        />
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      {name ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="min-w-0 truncate text-sm font-medium text-ink">{name}</p>
            <button type="button" className="btn btn-ghost text-xs" onClick={reset}>
              Choose another
            </button>
          </div>

          <Stats
            items={[
              { label: "file", value: formatBytes(size) },
              { label: "pages", value: String(pageCount || "–") },
              { label: "images", value: String(pages.length) },
              { label: "total", value: pages.length ? formatBytes(total) : "–" },
            ]}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Format">
              <Segmented
                label="Image format"
                value={format}
                onChange={(value) => void options({ format: value })}
                options={[
                  { value: "png", label: "PNG" },
                  { value: "jpeg", label: "JPEG" },
                ]}
              />
            </Field>
            <Field label="Resolution" hint={`${scale}×`}>
              <input
                type="range"
                className="range w-full"
                min={1}
                max={3}
                step={0.5}
                value={scale}
                onChange={(event) => void options({ scale: Number(event.target.value) })}
                aria-label="Render scale"
              />
            </Field>
          </div>

          {busy ? (
            <p className="text-xs text-muted">
              Rendering page {pages.length + 1} of {pageCount || "?"}…
            </p>
          ) : null}

          {pages.length ? (
            <>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void downloadZip()}>
                  Download all as ZIP
                </button>
              </div>

              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {pages.map((page) => (
                  <li key={page.number} className="rounded-xl border border-line bg-bg p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={page.url}
                      alt={`Page ${page.number}`}
                      className="w-full rounded-lg border border-line bg-white object-contain"
                    />
                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted">
                      <span>
                        {page.number} · {page.width}×{page.height}
                      </span>
                      <button
                        type="button"
                        className="btn btn-ghost px-2 py-1 text-[11px]"
                        onClick={() => downloadOne(page)}
                      >
                        Save
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
