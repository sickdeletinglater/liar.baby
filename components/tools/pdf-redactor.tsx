"use client";

import { useEffect, useState, type PointerEvent as ReactPointerEvent } from "react";
import { DropZone, Note, Stats } from "@/components/ui";
import { loadPdf, pdfBlob, pdfFilename } from "@/lib/pdf/core";
import { redactPdf, renderPagePreview, type Box } from "@/lib/pdf/extra";
import { downloadBlob, formatBytes } from "@/lib/utils";

type Draft = { x0: number; y0: number; x1: number; y1: number };

function toBox(draft: Draft): Box {
  return {
    x: Math.min(draft.x0, draft.x1),
    y: Math.min(draft.y0, draft.y1),
    width: Math.abs(draft.x1 - draft.x0),
    height: Math.abs(draft.y1 - draft.y0),
  };
}

export default function PdfRedactor() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pages, setPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [boxes, setBoxes] = useState<Record<number, Box[]>>({});
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  const total = Object.values(boxes).reduce((count, list) => count + list.length, 0);

  useEffect(() => {
    if (!bytes) return;
    let live = true;
    setLoading(true);
    setPreview("");
    renderPagePreview(bytes, pageNumber, 640)
      .then((result) => {
        if (live) setPreview(result.url);
      })
      .catch(() => {
        if (live) setError("This page could not be drawn.");
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [bytes, pageNumber]);

  async function addFile(files: File[]) {
    const next = files[0];
    if (!next) return;
    setError("");
    setBoxes({});
    setDraft(null);
    try {
      const doc = await loadPdf(next);
      setFile(next);
      setBytes(new Uint8Array(await next.arrayBuffer()));
      setPages(doc.getPageCount());
      setPageNumber(1);
    } catch {
      setFile(null);
      setBytes(null);
      setPages(0);
      setError("This PDF could not be opened. It may be locked with a password.");
    }
  }

  function spot(event: ReactPointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    };
  }

  function start(event: ReactPointerEvent<HTMLDivElement>) {
    if (!preview) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = spot(event);
    setDraft({ x0: point.x, y0: point.y, x1: point.x, y1: point.y });
  }

  function drag(event: ReactPointerEvent<HTMLDivElement>) {
    if (!draft) return;
    const point = spot(event);
    setDraft({ ...draft, x1: point.x, y1: point.y });
  }

  function drop() {
    if (!draft) return;
    const box = toBox(draft);
    setDraft(null);
    if (box.width < 0.01 || box.height < 0.01) return;
    setBoxes((current) => ({
      ...current,
      [pageNumber]: [...(current[pageNumber] ?? []), box],
    }));
  }

  async function exportPdf() {
    if (!file || !bytes || busy) return;
    setBusy(true);
    setError("");
    setProgress("Copying the pages…");
    try {
      const output = await redactPdf(bytes, boxes, (done, all) => {
        setProgress(`Burning the boxes into page ${done} of ${all}…`);
      });
      downloadBlob(pdfBlob(output), pdfFilename(file.name, "redacted"));
      setProgress("");
    } catch (cause) {
      setProgress("");
      setError(cause instanceof Error ? cause.message : "The redacted PDF could not be saved.");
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
        title="Drop the PDF to redact"
        hint="PDF. It stays in your browser."
      />

      {file ? (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn px-2.5 py-1 text-[11px]"
                disabled={pageNumber <= 1}
                onClick={() => setPageNumber((value) => Math.max(1, value - 1))}
              >
                Prev
              </button>
              <span className="font-mono text-[12px] text-muted">
                page {pageNumber} / {pages}
              </span>
              <button
                type="button"
                className="btn px-2.5 py-1 text-[11px]"
                disabled={pageNumber >= pages}
                onClick={() => setPageNumber((value) => Math.min(pages, value + 1))}
              >
                Next
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn px-2.5 py-1 text-[11px]"
                disabled={!(boxes[pageNumber] ?? []).length}
                onClick={() =>
                  setBoxes((current) => ({
                    ...current,
                    [pageNumber]: (current[pageNumber] ?? []).slice(0, -1),
                  }))
                }
              >
                Undo
              </button>
              <button
                type="button"
                className="btn px-2.5 py-1 text-[11px]"
                disabled={!(boxes[pageNumber] ?? []).length}
                onClick={() => setBoxes((current) => ({ ...current, [pageNumber]: [] }))}
              >
                Clear page
              </button>
            </div>
          </div>

          <div
            className="relative mt-3 select-none overflow-hidden rounded-lg border border-line bg-white"
            onPointerDown={start}
            onPointerMove={drag}
            onPointerUp={drop}
            onPointerCancel={drop}
            style={{ touchAction: "none", cursor: preview ? "crosshair" : "progress" }}
          >
            {preview ? (
              <img src={preview} alt={`Page ${pageNumber}`} className="block w-full" draggable={false} />
            ) : (
              <div className="h-72 animate-pulse bg-bg" aria-busy="true" aria-label="Loading page" />
            )}
            <div className="pointer-events-none absolute inset-0">
              {(boxes[pageNumber] ?? []).map((box, index) => (
                <span
                  key={`${index}-${box.x}-${box.y}`}
                  className="absolute bg-black"
                  style={{
                    left: `${box.x * 100}%`,
                    top: `${box.y * 100}%`,
                    width: `${box.width * 100}%`,
                    height: `${box.height * 100}%`,
                  }}
                />
              ))}
              {draft ? (
                <span
                  className="absolute border border-white/80 bg-black/90"
                  style={{
                    left: `${Math.min(draft.x0, draft.x1) * 100}%`,
                    top: `${Math.min(draft.y0, draft.y1) * 100}%`,
                    width: `${Math.abs(draft.x1 - draft.x0) * 100}%`,
                    height: `${Math.abs(draft.y1 - draft.y0) * 100}%`,
                  }}
                />
              ) : null}
            </div>
          </div>

          <p className="mt-2 text-[11.5px] text-muted">
            Drag on the page to mark an area. Mark as many areas as you need, on any page.
            {loading ? " Drawing the page…" : ""}
          </p>

          {progress ? <p className="mt-3 text-sm text-muted">{progress}</p> : null}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <Stats
              items={[
                { label: "pages", value: String(pages) },
                { label: "file", value: formatBytes(file.size) },
                { label: "boxes", value: String(total) },
              ]}
            />
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || !total}
              onClick={() => void exportPdf()}
            >
              {busy ? "Redacting…" : "Redact and download"}
            </button>
          </div>
        </>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      <div className="mt-4 rounded-xl border border-line bg-bg px-4 py-3">
        <p className="text-[12px] leading-relaxed text-muted">
          The boxes are burned into the pixels and each page is rebuilt as a picture, so the hidden
          words are gone from the file. The cost is that the text is no longer selectable or
          searchable.
        </p>
      </div>
    </div>
  );
}
