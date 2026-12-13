"use client";

import { useState } from "react";
import { Check, Field, Note, Slider, Stats } from "@/components/ui";
import { PRINT_PAPERS } from "@/lib/print/imposition";
import { LABEL_PRESETS, buildLabelSheet, labelPreset } from "@/lib/print/sheets";
import { downloadBlob, formatBytes } from "@/lib/utils";

export default function LabelSheet() {
  const [text, setText] = useState(
    "Ada Lovelace\n12 St James's Square\nLondon SW1Y 4LB\n\nGrace Hopper\n1 Harbour Street\nPortsmouth PO1 2AB",
  );
  const [presetId, setPresetId] = useState(LABEL_PRESETS[0].id);
  const [paperId, setPaperId] = useState(LABEL_PRESETS[0].paper);
  const [fontSize, setFontSize] = useState(9);
  const [guides, setGuides] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [size, setSize] = useState(0);

  const entries = text
    .split(/\n\s*\n/)
    .map((entry) => entry.trim())
    .filter(Boolean);
  const preset = labelPreset(presetId);
  const perSheet = preset.columns * preset.rows;
  const pages = Math.max(1, Math.ceil(entries.length / perSheet));

  async function exportPdf() {
    if (busy) return;
    if (!entries.length) {
      setError("Add at least one label. Leave a blank line between labels.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const bytes = await buildLabelSheet({
        entries,
        preset,
        paperId,
        fontSize,
        guides,
      });
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      setSize(blob.size);
      downloadBlob(blob, "label-sheet.pdf");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The PDF could not be made.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="space-y-2">
        <span className="label">Labels</span>
        <textarea
          className="field min-h-40 font-mono text-sm"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="One label per block. Leave a blank line between labels."
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Label size">
          <select
            className="field"
            value={presetId}
            onChange={(event) => {
              const next = labelPreset(event.target.value);
              setPresetId(next.id);
              setPaperId(next.paper);
            }}
          >
            {LABEL_PRESETS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Sheet size">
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
        <Slider
          label="Text size"
          value={fontSize}
          min={6}
          max={13}
          onChange={setFontSize}
          display={`${fontSize} pt`}
        />
        <div className="flex items-end pb-1">
          <Check label="Show label outlines" checked={guides} onChange={setGuides} />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <Stats
          items={[
            { label: "labels", value: String(entries.length) },
            { label: "per sheet", value: String(perSheet) },
            { label: "sheets", value: String(pages) },
            { label: "file", value: size ? formatBytes(size) : "—" },
          ]}
        />
        <button
          type="button"
          className="btn btn-primary"
          disabled={busy}
          onClick={() => void exportPdf()}
        >
          {busy ? "Making…" : "Download PDF"}
        </button>
      </div>

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : (
        <p className="mt-3 text-[12px] text-muted">
          Print at 100 percent with page scaling off so the labels line up with the sheet.
        </p>
      )}
    </div>
  );
}
