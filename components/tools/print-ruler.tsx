"use client";

import { useState } from "react";
import { Field, Note, Stats } from "@/components/ui";
import { PRINT_PAPERS } from "@/lib/print/imposition";
import { buildRuler } from "@/lib/print/sheets";
import { renderFirstPage } from "@/lib/pdf/ops";
import { downloadBlob } from "@/lib/utils";

export default function PrintRuler() {
  const [paperId, setPaperId] = useState("a4");
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function make(): Promise<Uint8Array | null> {
    return buildRuler(paperId);
  }

  async function showPreview() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const bytes = await make();
      if (bytes) setPreview(await renderFirstPage(bytes, 460));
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
        downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), "print-ruler.pdf");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The PDF could not be made.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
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
        <div className="flex items-end pb-2 text-[12px] leading-relaxed text-muted">
          <p>A 150 mm ruler, a 50 mm check square and print instructions on one page.</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn btn-ghost text-[12px]"
          onClick={() => void showPreview()}
          disabled={busy}
        >
          {busy ? "Drawing…" : "Update preview"}
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void exportPdf()}
          disabled={busy}
        >
          Download PDF
        </button>
      </div>

      {preview ? (
        <img
          src={preview}
          alt="Print ruler preview"
          className="mt-4 w-full max-w-[460px] rounded-lg border border-line bg-white"
        />
      ) : null}

      <div className="mt-4 border-t border-line pt-4">
        <Stats
          items={[
            { label: "ruler", value: "150 mm" },
            { label: "check square", value: "50 mm" },
            { label: "paper", value: PRINT_PAPERS.find((paper) => paper.id === paperId)?.label ?? "" },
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
