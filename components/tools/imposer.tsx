"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, DropZone, Field, Note, Segmented, Slider, Stats } from "@/components/ui";
import {
  PRINT_PAPERS,
  gridForPages,
  imposePdf,
  layoutSheet,
  paperById,
  planBooklet,
  planGrid,
  readPdfPageCount,
  sheetSizeMm,
  type ImpositionMode,
  type ImpositionOutput,
  type PrintOptions,
  type PrintOrientation,
  type SheetPlan,
} from "@/lib/print/imposition";
import { downloadBlob, formatBytes } from "@/lib/utils";

const DEFAULTS: PrintOptions = {
  mode: "booklet",
  paperId: "a4",
  orientation: "landscape",
  pagesPerSheet: 4,
  marginMm: 5,
  gutterMm: 2,
  cropMarks: true,
  duplex: false,
};

function SheetPreview({
  plan,
  label,
  cols,
  rows,
  ratio,
}: {
  plan: SheetPlan;
  label: string;
  cols: number;
  rows: number;
  ratio: number;
}) {
  const cells = layoutSheet(plan.front, cols, rows);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="label">{label}</span>
        <span className="font-mono text-[10px] text-muted">
          {plan.front.filter(Boolean).length} pages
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
          {cells.map((cell) => (
            <div
              key={`${cell.row}-${cell.col}`}
              className="flex min-h-0 items-center justify-center rounded border border-line/70 bg-bg/80 font-mono text-[10px] text-muted"
            >
              {cell.page || "—"}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Imposer() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [settings, setSettings] = useState<PrintOptions>(DEFAULTS);
  const [output, setOutput] = useState<ImpositionOutput | null>(null);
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

  function update(patch: Partial<PrintOptions>) {
    setSettings((current) => ({ ...current, ...patch }));
    setOutput(null);
  }

  const plans = useMemo(() => {
    if (!pageCount) return [];
    return settings.mode === "booklet"
      ? planBooklet(pageCount)
      : planGrid(pageCount, settings.pagesPerSheet, settings.duplex);
  }, [pageCount, settings.mode, settings.pagesPerSheet, settings.duplex]);

  const perSheet = settings.mode === "booklet" ? 2 : settings.pagesPerSheet;
  const grid = gridForPages(perSheet);
  const paper = paperById(settings.paperId);
  const size = sheetSizeMm(paper, settings.orientation);

  async function run() {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await imposePdf(file, settings);
      setOutput(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The PDF could not be imposed.");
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
            <Field label="Layout">
              <Segmented
                label="Layout"
                value={settings.mode}
                onChange={(mode: ImpositionMode) => update({ mode, duplex: mode === "booklet" ? false : settings.duplex })}
                options={[
                  { value: "booklet", label: "Booklet" },
                  { value: "grid", label: "Grid" },
                ]}
              />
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
            <Field label="Orientation">
              <Segmented
                label="Orientation"
                value={settings.orientation}
                onChange={(orientation: PrintOrientation) => update({ orientation })}
                options={[
                  { value: "portrait", label: "Portrait" },
                  { value: "landscape", label: "Landscape" },
                ]}
              />
            </Field>
            <Field label="Pages per sheet" hint={settings.mode === "booklet" ? "2 for booklets" : undefined}>
              <select
                className="field"
                value={settings.mode === "booklet" ? 2 : settings.pagesPerSheet}
                disabled={settings.mode === "booklet"}
                onChange={(event) => update({ pagesPerSheet: Number(event.target.value) })}
              >
                {[2, 4, 6, 8, 9].map((count) => (
                  <option key={count} value={count}>
                    {count}-up
                  </option>
                ))}
              </select>
            </Field>
            <Slider
              label="Margin"
              value={settings.marginMm}
              min={0}
              max={20}
              onChange={(marginMm) => update({ marginMm })}
              display={`${settings.marginMm} mm`}
            />
            <Slider
              label="Gutter"
              value={settings.gutterMm}
              min={0}
              max={12}
              onChange={(gutterMm) => update({ gutterMm })}
              display={`${settings.gutterMm} mm`}
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
            <Check
              label="Crop marks"
              checked={settings.cropMarks}
              onChange={(cropMarks) => update({ cropMarks })}
            />
            {settings.mode === "grid" ? (
              <Check
                label="Duplex"
                checked={settings.duplex}
                onChange={(duplex) => update({ duplex })}
              />
            ) : null}
          </div>

          <div className="mt-5 rounded-xl border border-line bg-panel-2 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-ink">Sheet preview</span>
              <span className="font-mono text-[10px] text-muted">
                {size.width} × {size.height} mm
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {plans.slice(0, 2).map((plan, index) => (
                <div key={index} className="space-y-3">
                  <SheetPreview
                    plan={plan}
                    label={`Sheet ${index + 1} front`}
                    cols={grid.cols}
                    rows={grid.rows}
                    ratio={size.width / size.height}
                  />
                  {(settings.mode === "booklet" || settings.duplex) && plan.back.some(Boolean) ? (
                    <SheetPreview
                      plan={{ front: plan.back, back: [] }}
                      label={`Sheet ${index + 1} back`}
                      cols={grid.cols}
                      rows={grid.rows}
                      ratio={size.width / size.height}
                    />
                  ) : null}
                </div>
              ))}
            </div>
            {plans.length > 2 ? (
              <p className="mt-3 text-[11px] text-muted">
                Preview shows the first 2 of {plans.length} sheets.
              </p>
            ) : null}
          </div>

          <div className="mt-4">
            <Stats
              items={[
                { label: "sheets", value: plans.length ? String(plans.length) : "—" },
                { label: "pages", value: pageCount ? String(pageCount) : "—" },
                { label: "up", value: `${perSheet}-up` },
                { label: "crop", value: settings.cropMarks ? "on" : "off" },
              ]}
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={!pageCount || busy} onClick={() => void run()}>
              {busy ? "Making…" : "Make PDF"}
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

          {output ? (
            <p className="mt-3 text-xs text-muted">
              {output.sheets} sheets, {output.blanks} blank
              {output.blanks === 1 ? "" : "s"}.
            </p>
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
