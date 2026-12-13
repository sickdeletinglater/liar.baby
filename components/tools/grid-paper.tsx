"use client";

import { useState } from "react";
import { Field, Note, Segmented, Slider, Stats } from "@/components/ui";
import { PRINT_PAPERS } from "@/lib/print/imposition";
import { buildGridPaper, type GridKind } from "@/lib/print/sheets";
import { renderFirstPage } from "@/lib/pdf/ops";
import { downloadBlob } from "@/lib/utils";

const KINDS: { value: GridKind; label: string }[] = [
  { value: "graph", label: "Graph" },
  { value: "dot", label: "Dot" },
  { value: "lined", label: "Lined" },
  { value: "isometric", label: "Isometric" },
];

export default function GridPaper() {
  const [kind, setKind] = useState<GridKind>("graph");
  const [paperId, setPaperId] = useState("a4");
  const [spacing, setSpacing] = useState(5);
  const [margin, setMargin] = useState(12);
  const [pages, setPages] = useState("1");
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function make(): Promise<Uint8Array | null> {
    return buildGridPaper({
      kind,
      paperId,
      spacing,
      margin,
      pages: Math.max(1, Math.min(10, Math.round(Number(pages) || 1))),
    });
  }

  async function showPreview() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const bytes = await make();
      if (bytes) setPreview(await renderFirstPage(bytes, 420));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The preview could not be drawn.");
    } finally {
      setBusy(false);
    }
  }

  async function exportPdf() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const bytes = await make();
      if (bytes) {
        downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), `${kind}-paper.pdf`);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The PDF could not be made.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <Segmented label="Pattern" value={kind} onChange={setKind} options={KINDS} />

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Paper">
          <select
            className="field"
            value={paperId}
            onChange={(event) => setPaperId(event.target.value)}
          >
            {PRINT_PAPERS.filter((paper) => paper.id === "a4" || paper.id === "letter").map(
              (paper) => (
                <option key={paper.id} value={paper.id}>
                  {paper.label}
                </option>
              ),
            )}
          </select>
        </Field>
        <Field label="Pages">
          <input
            type="number"
            min={1}
            max={10}
            className="field font-mono text-sm"
            value={pages}
            onChange={(event) => setPages(event.target.value)}
          />
        </Field>
        <Slider
          label="Spacing"
          value={spacing}
          min={2}
          max={20}
          onChange={setSpacing}
          display={`${spacing} mm`}
        />
        <Slider
          label="Margin"
          value={margin}
          min={5}
          max={30}
          onChange={setMargin}
          display={`${margin} mm`}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-ghost text-[12px]" onClick={() => void showPreview()} disabled={busy}>
          {busy ? "Drawing…" : "Update preview"}
        </button>
        <button type="button" className="btn btn-primary" onClick={() => void exportPdf()} disabled={busy}>
          Download PDF
        </button>
      </div>

      {preview ? (
        <img
          src={preview}
          alt="Grid paper preview"
          className="mt-4 w-full max-w-[420px] rounded-lg border border-line bg-white"
        />
      ) : null}

      <div className="mt-4 border-t border-line pt-4">
        <Stats
          items={[
            { label: "pattern", value: kind },
            { label: "spacing", value: `${spacing} mm` },
            { label: "margin", value: `${margin} mm` },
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
