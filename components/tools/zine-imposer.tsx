"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, DropZone, Field, Note, Segmented, Stats } from "@/components/ui";
import {
  PRINT_PAPERS,
  paperById,
  readPdfPageCount,
  sheetSizeMm,
} from "@/lib/print/imposition";
import {
  ZINE_FOLDS,
  imposeZine,
  planZine,
  type ZineFold,
  type ZineOutput,
  type ZinePlacement,
  type ZineSettings,
} from "@/lib/print/zine";
import { downloadBlob, formatBytes } from "@/lib/utils";

const DEFAULTS: ZineSettings = {
  fold: "mini-8",
  paperId: "a4",
  panels: 4,
  doubleSided: false,
  split: false,
  guides: true,
};

function Sheet({
  placements,
  cols,
  rows,
  ratio,
  label,
}: {
  placements: ZinePlacement[];
  cols: number;
  rows: number;
  ratio: number;
  label: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="label">{label}</span>
        <span className="font-mono text-[10px] text-muted">
          {placements.length} panels
        </span>
      </div>
      <div className="rounded-lg border border-line bg-panel-2 p-1.5">
        <div
          className="grid gap-1"
          style={{
            aspectRatio: `${ratio}`,
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
          }}
        >
          {placements.map((placement) => (
            <div
              key={`${placement.row}-${placement.col}`}
              className="flex min-h-0 items-center justify-center rounded border border-line/70 bg-bg/80 font-mono text-[10px] text-muted"
              style={{ transform: placement.rotation ? "rotate(180deg)" : undefined }}
            >
              {placement.page}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ZineImposer() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [settings, setSettings] = useState<ZineSettings>(DEFAULTS);
  const [output, setOutput] = useState<ZineOutput | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) return;
    let active = true;
    void readPdfPageCount(file)
      .then((count) => {
        if (active) {
          setPageCount(count);
          setOutput(null);
        }
      })
      .catch(() => {
        if (active) {
          setPageCount(0);
          setError("This PDF could not be read. It may be encrypted or damaged.");
        }
      });
    return () => {
      active = false;
    };
  }, [file]);

  function update(patch: Partial<ZineSettings>) {
    setSettings((current) => ({ ...current, ...patch }));
    setOutput(null);
  }

  const plan = useMemo(() => planZine(settings), [settings]);
  const paper = paperById(settings.paperId);
  const size = sheetSizeMm(paper, "landscape");
  const options = ZINE_FOLDS;
  const truncated = settings.fold === "mini-8" && pageCount > 8;

  async function run() {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await imposeZine(file, settings);
      setOutput(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The zine could not be made.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept=".pdf,application/pdf"
        onFiles={(files) => {
          const next = files[0];
          if (!next) return;
          setError("");
          setFile(next);
          setPageCount(0);
          setOutput(null);
        }}
        compact={Boolean(file)}
        title="Drop a PDF or paste here"
        hint="PDF"
      />

      {file ? (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-muted">
            <span className="max-w-full truncate text-ink/90">{file.name}</span>
            <span>{formatBytes(file.size)}</span>
            <span>{pageCount ? `${pageCount} pages` : "reading…"}</span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Fold">
              <select
                className="field"
                value={settings.fold}
                onChange={(event) =>
                  update({
                    fold: event.target.value as ZineFold,
                    doubleSided: event.target.value === "accordion" ? settings.doubleSided : false,
                    split: event.target.value === "accordion" ? settings.split : false,
                  })
                }
              >
                {options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Paper">
              <select
                className="field"
                value={settings.paperId}
                onChange={(event) => update({ paperId: event.target.value })}
              >
                {PRINT_PAPERS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Panels" hint={settings.fold === "mini-8" ? "Fixed at 8" : undefined}>
              <select
                className="field"
                value={settings.panels}
                disabled={settings.fold === "mini-8"}
                onChange={(event) => update({ panels: Number(event.target.value) })}
              >
                {[4, 6, 8].map((count) => (
                  <option key={count} value={count}>
                    {count} panels
                  </option>
                ))}
              </select>
            </Field>
            <div className="flex flex-col justify-end gap-2">
              {settings.fold === "accordion" ? (
                <>
                  <Check
                    label="Double-sided"
                    checked={settings.doubleSided}
                    onChange={(doubleSided) => update({ doubleSided })}
                  />
                  <Check
                    label="Split into strips"
                    checked={settings.split}
                    onChange={(split) => update({ split })}
                  />
                </>
              ) : null}
              <Check
                label="Fold and cut guides"
                checked={settings.guides}
                onChange={(guides) => update({ guides })}
              />
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-line bg-panel-2 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-ink">Print preview</span>
              <span className="font-mono text-[10px] text-muted">
                {size.width} × {size.height} mm
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {plan.sides.map((side) => (
                <Sheet
                  key={side.name}
                  placements={side.placements}
                  cols={plan.cols}
                  rows={plan.rows}
                  ratio={size.width / size.height}
                  label={side.name}
                />
              ))}
            </div>
          </div>

          <div className="mt-4">
            <Stats
              items={[
                { label: "sheets", value: String(plan.sides.length) },
                { label: "panels", value: String(plan.cols * plan.rows) },
                { label: "pages", value: pageCount ? String(pageCount) : "—" },
                { label: "fold", value: settings.fold === "mini-8" ? "mini 8" : "accordion" },
              ]}
            />
          </div>

          {truncated ? (
            <p className="mt-3 text-xs text-amber-300/80">Uses pages 1–8.</p>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={!pageCount || busy} onClick={() => void run()}>
              {busy ? "Making zine…" : "Make zine PDF"}
            </button>
            {output ? (
              <button
                type="button"
                className="btn"
                onClick={() => downloadBlob(output.blob, output.name)}
              >
                Download PDF
              </button>
            ) : null}
            <button
              type="button"
              className="btn"
              onClick={() => {
                setFile(null);
                setPageCount(0);
                setOutput(null);
                setError("");
              }}
            >
              Clear
            </button>
          </div>

          <ol className="mt-4 space-y-1 text-xs leading-relaxed text-muted">
            {plan.instructions.map((step) => (
              <li key={step} className="flex gap-2">
                <span className="text-accent">•</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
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
