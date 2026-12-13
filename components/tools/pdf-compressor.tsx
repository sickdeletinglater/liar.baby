"use client";

import { useEffect, useState } from "react";
import { Check, DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import {
  loadPdf,
  pdfBlob,
  pdfFilename,
  rasterCompress,
  resavePdf,
} from "@/lib/pdf/core";
import { downloadBlob, formatBytes } from "@/lib/utils";

type Output = { blob: Blob; url: string; size: number };

export default function PdfCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pages, setPages] = useState(0);
  const [quality, setQuality] = useState(0.7);
  const [scale, setScale] = useState("1.5");
  const [grayscale, setGrayscale] = useState(false);
  const [output, setOutput] = useState<Output | null>(null);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(
    () => () => {
      if (output?.url) URL.revokeObjectURL(output.url);
    },
    [output],
  );

  function clearOutput() {
    setOutput((current) => {
      if (current) URL.revokeObjectURL(current.url);
      return null;
    });
    setNote("");
    setProgress({ done: 0, total: 0 });
  }

  async function addFile(files: File[]) {
    const next = files[0];
    if (!next) return;
    setError("");
    clearOutput();
    try {
      const data = new Uint8Array(await next.arrayBuffer());
      const doc = await loadPdf(next);
      setFile(next);
      setBytes(data);
      setPages(doc.getPageCount());
    } catch {
      setFile(null);
      setBytes(null);
      setPages(0);
      setError("This PDF could not be opened. It may be encrypted or damaged.");
    }
  }

  async function compress() {
    if (!file || !bytes || busy) return;
    setBusy(true);
    setError("");
    clearOutput();
    try {
      const result = await rasterCompress(bytes, {
        scale: Number(scale),
        quality,
        grayscale,
        onProgress: (done, total) => setProgress({ done, total }),
      });
      const blob = pdfBlob(result.bytes);
      const url = URL.createObjectURL(blob);
      setOutput({ blob, url, size: blob.size });
      setNote("Text and links will not be selectable.");
    } catch {
      try {
        const resaved = await resavePdf(bytes);
        const blob = pdfBlob(resaved);
        const url = URL.createObjectURL(blob);
        setOutput({ blob, url, size: blob.size });
        setNote("The file was saved again, but not compressed.");
      } catch {
        setError("This PDF could not be compressed.");
      }
    } finally {
      setBusy(false);
    }
  }

  const saving = output && file ? Math.round((1 - output.size / file.size) * 100) : 0;

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept="application/pdf,.pdf"
        onFiles={addFile}
        compact={Boolean(file)}
        title="Drop a PDF or paste here"
        hint="PDF"
      />

      {file ? (
        <>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Slider
              label="Quality"
              value={quality}
              min={0.3}
              max={0.95}
              step={0.05}
              onChange={setQuality}
              display={`${Math.round(quality * 100)}%`}
            />
            <div className="space-y-2">
              <span className="label">Resolution</span>
              <Segmented
                label="Resolution"
                value={scale}
                onChange={setScale}
                options={[
                  { value: "1", label: "1×" },
                  { value: "1.5", label: "1.5×" },
                  { value: "2", label: "2×" },
                ]}
              />
            </div>
            <Check label="Convert pages to grayscale" checked={grayscale} onChange={setGrayscale} />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <Stats
              items={[
                { label: "pages", value: String(pages) },
                { label: "original", value: formatBytes(file.size) },
                { label: "result", value: output ? formatBytes(output.size) : "—" },
                {
                  label: "saved",
                  value: output ? (saving >= 0 ? `${saving}%` : `${Math.abs(saving)}% bigger`) : "—",
                },
              ]}
            />
            <div className="flex gap-2">
              {output ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() => downloadBlob(output.blob, pdfFilename(file.name, "compressed"))}
                >
                  Download
                </button>
              ) : null}
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                onClick={() => void compress()}
              >
                {busy
                  ? progress.total
                    ? `Compressing ${progress.done}/${progress.total}`
                    : "Starting…"
                  : "Compress PDF"}
              </button>
            </div>
          </div>

          {busy && progress.total ? (
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-accent transition-[width]"
                style={{ width: `${(progress.done / progress.total) * 100}%` }}
              />
            </div>
          ) : null}

          {note ? (
            <p className="mt-2 text-xs leading-relaxed text-amber-300/80">{note}</p>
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
