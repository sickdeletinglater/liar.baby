"use client";

import { useState } from "react";
import { DropZone, Field, Note, Stats } from "@/components/ui";
import { loadPdf, pdfBlob, pdfFilename, pointsToMm } from "@/lib/pdf/core";
import { scalePdf } from "@/lib/pdf/ops";
import { downloadBlob, formatBytes } from "@/lib/utils";

const MM_TO_POINTS = 72 / 25.4;

const TARGETS = [
  { id: "a4", label: "A4 portrait", width: 210, height: 297 },
  { id: "a4-landscape", label: "A4 landscape", width: 297, height: 210 },
  { id: "letter", label: "Letter portrait", width: 215.9, height: 279.4 },
  { id: "letter-landscape", label: "Letter landscape", width: 279.4, height: 215.9 },
  { id: "custom", label: "Custom size", width: 210, height: 297 },
];

export default function PdfScale() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pages, setPages] = useState(0);
  const [firstSize, setFirstSize] = useState("");
  const [target, setTarget] = useState("a4");
  const [width, setWidth] = useState("210");
  const [height, setHeight] = useState("297");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addFile(files: File[]) {
    const next = files[0];
    if (!next) return;
    setError("");
    try {
      const doc = await loadPdf(next);
      const page = doc.getPage(0);
      const size = page.getSize();
      const rotation = page.getRotation().angle % 180 !== 0;
      setFirstSize(
        `${Math.round(pointsToMm(rotation ? size.height : size.width))} × ${Math.round(
          pointsToMm(rotation ? size.width : size.height),
        )} mm`,
      );
      setPages(doc.getPageCount());
      setBytes(new Uint8Array(await next.arrayBuffer()));
      setFile(next);
    } catch {
      setFile(null);
      setBytes(null);
      setPages(0);
      setError("This PDF could not be opened. It may be encrypted or damaged.");
    }
  }

  const preset = TARGETS.find((item) => item.id === target) ?? TARGETS[0];
  const targetWidth = (target === "custom" ? Number(width) : preset.width) || 210;
  const targetHeight = (target === "custom" ? Number(height) : preset.height) || 297;

  async function exportPdf() {
    if (!file || !bytes || busy) return;
    setBusy(true);
    setError("");
    try {
      const output = await scalePdf(bytes, {
        width: targetWidth * MM_TO_POINTS,
        height: targetHeight * MM_TO_POINTS,
      });
      downloadBlob(pdfBlob(output), pdfFilename(file.name, "scaled"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The PDF could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept="application/pdf,.pdf"
        onFiles={(files) => void addFile(files)}
        compact={Boolean(file)}
        title="Drop a PDF or paste here"
        hint="PDF"
      />

      {file ? (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="label">New page size</span>
              <select
                className="field"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
              >
                {TARGETS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            {target === "custom" ? (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Width" hint="mm">
                  <input
                    type="number"
                    min={50}
                    max={2000}
                    className="field font-mono text-sm"
                    value={width}
                    onChange={(event) => setWidth(event.target.value)}
                  />
                </Field>
                <Field label="Height" hint="mm">
                  <input
                    type="number"
                    min={50}
                    max={2000}
                    className="field font-mono text-sm"
                    value={height}
                    onChange={(event) => setHeight(event.target.value)}
                  />
                </Field>
              </div>
            ) : (
              <p className="self-end pb-2 text-[12px] text-muted">
                Each page is scaled to fit and centred. Page rotation stays as it is.
              </p>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <Stats
              items={[
                { label: "pages", value: String(pages) },
                { label: "first page", value: firstSize || "—" },
                { label: "new size", value: `${Math.round(targetWidth)} × ${Math.round(targetHeight)} mm` },
                { label: "file", value: formatBytes(file.size) },
              ]}
            />
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={() => void exportPdf()}
            >
              {busy ? "Saving…" : "Export PDF"}
            </button>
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
