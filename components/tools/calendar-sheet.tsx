"use client";

import { useState } from "react";
import { Check, Field, Note, Segmented, Stats } from "@/components/ui";
import { MONTH_NAMES, buildCalendarPdf, type WeekStart } from "@/lib/print/calendar";
import { renderFirstPage } from "@/lib/pdf/ops";
import { downloadBlob } from "@/lib/utils";

const WEEK_STARTS: { value: WeekStart; label: string }[] = [
  { value: "monday", label: "Monday" },
  { value: "sunday", label: "Sunday" },
];

const THIS_YEAR = new Date().getFullYear();

export default function CalendarSheet() {
  const [year, setYear] = useState(String(THIS_YEAR));
  const [month, setMonth] = useState("all");
  const [weekStart, setWeekStart] = useState<WeekStart>("monday");
  const [weekNumbers, setWeekNumbers] = useState(true);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const wholeYear = month === "all";

  async function make(): Promise<Uint8Array | null> {
    const value = Number(year);
    if (!Number.isFinite(value) || value < 1900 || value > 2200) {
      setError("Use a year from 1900 to 2200.");
      return null;
    }
    return buildCalendarPdf({
      year: value,
      month: wholeYear ? null : Number(month),
      weekStart,
      weekNumbers: wholeYear ? false : weekNumbers,
      paperId: "a4",
    });
  }

  async function showPreview() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const bytes = await make();
      if (bytes) setPreview(await renderFirstPage(bytes, 520));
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
        const name = wholeYear ? `calendar-${year}.pdf` : `calendar-${year}-${month}.pdf`;
        downloadBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }), name);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The PDF could not be made.");
    } finally {
      setBusy(false);
    }
  }

  async function printSheet() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const bytes = await make();
      if (!bytes) return;
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      const frame = document.createElement("iframe");
      frame.setAttribute("aria-hidden", "true");
      frame.style.position = "fixed";
      frame.style.right = "0";
      frame.style.bottom = "0";
      frame.style.width = "0";
      frame.style.height = "0";
      frame.style.border = "0";
      frame.src = url;
      frame.onload = () => {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
        window.setTimeout(() => {
          frame.remove();
          URL.revokeObjectURL(url);
        }, 60000);
      };
      document.body.appendChild(frame);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The print dialog could not open.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Year">
          <input
            type="number"
            min={1900}
            max={2200}
            className="field font-mono text-sm"
            value={year}
            onChange={(event) => setYear(event.target.value)}
            aria-label="Year"
          />
        </Field>
        <Field label="Months">
          <select
            className="field"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            aria-label="Month"
          >
            <option value="all">Whole year</option>
            {MONTH_NAMES.map((name, index) => (
              <option key={name} value={String(index)}>
                {name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Week start">
          <Segmented
            label="Week start"
            value={weekStart}
            onChange={setWeekStart}
            options={WEEK_STARTS}
          />
        </Field>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <Check label="Week numbers" checked={weekNumbers && !wholeYear} onChange={setWeekNumbers} />
        {wholeYear ? (
          <span className="text-[11px] text-muted">Week numbers show on a single-month sheet.</span>
        ) : null}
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
        <button type="button" className="btn text-[12px]" onClick={() => void printSheet()} disabled={busy}>
          Print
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
          alt={wholeYear ? `Calendar for ${year}` : `${MONTH_NAMES[Number(month)]} ${year}`}
          className="mt-4 w-full max-w-[520px] rounded-lg border border-line bg-white"
        />
      ) : null}

      <div className="mt-4 border-t border-line pt-4">
        <Stats
          items={[
            { label: "year", value: year || "—" },
            { label: "sheets", value: wholeYear ? "1 (whole year)" : "1 (month)" },
            { label: "week", value: weekStart === "monday" ? "starts Monday" : "starts Sunday" },
          ]}
        />
      </div>

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      <div className="mt-4">
        <Note>
          The sheet is A4. Turn off page scaling in the print dialog, or set it to 100 percent, so the
          grid fills the page.
        </Note>
      </div>
    </div>
  );
}
