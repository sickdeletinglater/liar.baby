"use client";

import { useState } from "react";
import { degrees } from "pdf-lib";
import { DropZone, Note, Stats } from "@/components/ui";
import {
  PAPER_SIZES,
  cropPage,
  cropPageToPaper,
  downloadPdf,
  loadPdf,
  mmToPoints,
  pageInfos,
  pdfFilename,
  type PageInfo,
  type PaperId,
} from "@/lib/pdf/core";
import { cn } from "@/lib/utils";

type Margins = { left: number; top: number; right: number; bottom: number };
type PaperChoice = PaperId | "none";

const EMPTY: Margins = { left: 0, top: 0, right: 0, bottom: 0 };

export default function PdfRotateCrop() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageInfo[]>([]);
  const [rotations, setRotations] = useState<number[]>([]);
  const [selected, setSelected] = useState(0);
  const [margins, setMargins] = useState<Margins>(EMPTY);
  const [paper, setPaper] = useState<PaperChoice>("none");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addFile(files: File[]) {
    const next = files[0];
    if (!next) return;
    setError("");
    try {
      const doc = await loadPdf(next);
      const infos = pageInfos(doc);
      setFile(next);
      setPages(infos);
      setRotations(infos.map((page) => page.rotation));
      setSelected(0);
      setMargins(EMPTY);
      setPaper("none");
    } catch {
      setFile(null);
      setPages([]);
      setRotations([]);
      setError("This PDF could not be opened. It may be encrypted or damaged.");
    }
  }

  function rotate(indexes: number[], delta: number) {
    setRotations((current) =>
      current.map((angle, index) =>
        indexes.includes(index) ? ((angle + delta) % 360 + 360) % 360 : angle,
      ),
    );
  }

  async function exportPdf() {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    try {
      const doc = await loadPdf(file);
      const all = doc.getPages();
      all.forEach((page, index) => {
        page.setRotation(degrees(rotations[index] ?? 0));
        if (paper !== "none") {
          cropPageToPaper(page, paper);
        } else if (
          margins.left ||
          margins.top ||
          margins.right ||
          margins.bottom
        ) {
          cropPage(page, {
            left: mmToPoints(margins.left),
            top: mmToPoints(margins.top),
            right: mmToPoints(margins.right),
            bottom: mmToPoints(margins.bottom),
          });
        }
      });
      await downloadPdf(doc, pdfFilename(file.name, "rotated-cropped"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The PDF could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  function setMargin(key: keyof Margins, value: string) {
    setMargins((current) => ({
      ...current,
      [key]: Math.max(0, Number(value) || 0),
    }));
  }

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
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <Stats
              items={[
                { label: "pages", value: String(pages.length) },
                { label: "selected", value: String(selected + 1) },
                { label: "crop", value: paper === "none" ? "custom" : PAPER_SIZES[paper].label },
              ]}
            />
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                className="btn h-7 px-2 text-xs"
                onClick={() => rotate([selected], -90)}
              >
                Rotate −
              </button>
              <button
                type="button"
                className="btn h-7 px-2 text-xs"
                onClick={() => rotate([selected], 90)}
              >
                Rotate +
              </button>
              <button
                type="button"
                className="btn h-7 px-2 text-xs"
                onClick={() => rotate(pages.map((_, index) => index), -90)}
              >
                All −
              </button>
              <button
                type="button"
                className="btn h-7 px-2 text-xs"
                onClick={() => rotate(pages.map((_, index) => index), 90)}
              >
                All +
              </button>
            </div>
          </div>

          <div className="mt-4 grid max-h-64 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
            {pages.map((page, index) => (
              <button
                key={index}
                type="button"
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-colors",
                  selected === index
                    ? "border-accent/60 bg-accent/[0.08]"
                    : "border-line bg-bg/50 hover:border-line-strong",
                )}
              >
                <div
                  className="h-12 w-9 rounded-sm border border-line-strong bg-panel"
                  style={{ transform: `rotate(${rotations[index] ?? 0}deg)` }}
                />
                <span className="font-mono text-[10px] text-ink">{index + 1}</span>
                <span className="font-mono text-[9px] text-muted">{rotations[index] ?? 0}°</span>
              </button>
            ))}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="label">Margins (mm)</span>
              <div className="grid grid-cols-2 gap-2">
                {(["left", "top", "right", "bottom"] as const).map((side) => (
                  <label key={side} className="flex items-center gap-2 text-[11px] text-muted">
                    <span className="w-10 capitalize">{side}</span>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      className="field py-1.5"
                      value={margins[side]}
                      onChange={(event) => setMargin(side, event.target.value)}
                    />
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <span className="label">Crop to paper</span>
              <select
                className="field"
                value={paper}
                onChange={(event) => setPaper(event.target.value as PaperChoice)}
              >
                <option value="none">No paper crop</option>
                {Object.entries(PAPER_SIZES).map(([id, size]) => (
                  <option key={id} value={id}>
                    {size.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn w-full"
                onClick={() => {
                  setMargins(EMPTY);
                  setPaper("none");
                }}
              >
                Clear crop
              </button>
            </div>
          </div>

          <div className="mt-4 flex justify-end border-t border-line pt-4">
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
