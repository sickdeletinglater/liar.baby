"use client";

import { useState } from "react";
import { DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import {
  addPageNumbers,
  downloadPdf,
  loadPdf,
  numberText,
  pdfFilename,
  type NumberFormat,
  type NumberPosition,
} from "@/lib/pdf/core";

const FORMATS: { value: NumberFormat; label: string }[] = [
  { value: "n", label: "1" },
  { value: "n-of-N", label: "1 / 12" },
  { value: "page-n-of-N", label: "Page 1 of 12" },
];

const POSITIONS: { value: NumberPosition; label: string }[] = [
  { value: "bottom-center", label: "Bottom center" },
  { value: "bottom-right", label: "Bottom right" },
  { value: "bottom-left", label: "Bottom left" },
  { value: "top-center", label: "Top center" },
  { value: "top-right", label: "Top right" },
  { value: "top-left", label: "Top left" },
];

export default function PdfPageNumberer() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [start, setStart] = useState(1);
  const [format, setFormat] = useState<NumberFormat>("n-of-N");
  const [position, setPosition] = useState<NumberPosition>("bottom-center");
  const [size, setSize] = useState(11);
  const [margin, setMargin] = useState(28);
  const [white, setWhite] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addFile(files: File[]) {
    const next = files[0];
    if (!next) return;
    setError("");
    try {
      const doc = await loadPdf(next);
      setFile(next);
      setPageCount(doc.getPageCount());
    } catch {
      setFile(null);
      setPageCount(0);
      setError("This PDF could not be opened. It may be encrypted or damaged.");
    }
  }

  async function exportPdf() {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    try {
      const doc = await loadPdf(file);
      await addPageNumbers(doc, {
        start: Math.max(1, start),
        format,
        position,
        size,
        margin,
        white,
      });
      await downloadPdf(doc, pdfFilename(file.name, "numbered"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The PDF could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  const sample = numberText(0, Math.max(1, pageCount), Math.max(1, start), format);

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
            <div className="space-y-2">
              <span className="label">Format</span>
              <select
                className="field"
                value={format}
                onChange={(event) => setFormat(event.target.value as NumberFormat)}
              >
                {FORMATS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <span className="label">Position</span>
              <select
                className="field"
                value={position}
                onChange={(event) => setPosition(event.target.value as NumberPosition)}
              >
                {POSITIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <span className="label">First number</span>
              <input
                type="number"
                min={1}
                step={1}
                className="field"
                value={start}
                onChange={(event) => setStart(Math.max(1, Number(event.target.value) || 1))}
              />
            </div>
            <Slider
              label="Font size"
              value={size}
              min={8}
              max={24}
              onChange={setSize}
              display={`${size} pt`}
            />
            <Slider
              label="Margin"
              value={margin}
              min={8}
              max={72}
              onChange={setMargin}
              display={`${margin} pt`}
            />
            <div className="space-y-2">
              <span className="label">Text colour</span>
              <Segmented
                label="Text colour"
                value={white ? "white" : "black"}
                onChange={(value) => setWhite(value === "white")}
                options={[
                  { value: "black", label: "Black" },
                  { value: "white", label: "White" },
                ]}
              />
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-line bg-bg/60 p-3">
            <p className="label">Sample</p>
            <p className={white ? "mt-1 text-sm text-white" : "mt-1 text-sm text-ink"}>
              {sample}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <Stats
              items={[
                { label: "pages", value: String(pageCount) },
                { label: "format", value: FORMATS.find((item) => item.value === format)?.label ?? "" },
                { label: "colour", value: white ? "white" : "black" },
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
