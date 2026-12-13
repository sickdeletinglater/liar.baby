"use client";

import { useRef, useState } from "react";
import { PDFDocument, degrees } from "pdf-lib";
import { DropZone, Note, Stats } from "@/components/ui";
import { downloadPdf, pdfFilename } from "@/lib/pdf/core";
import { cn } from "@/lib/utils";

type Source = { doc: PDFDocument; name: string };
type Entry = {
  id: string;
  sourceId: string;
  sourceIndex: number;
  width: number;
  height: number;
  rotation: number;
};

export default function PdfOrganiser() {
  const [pages, setPages] = useState<Entry[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [names, setNames] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sources = useRef(new Map<string, Source>());

  async function addFiles(files: File[]) {
    setError("");
    const additions: Entry[] = [];
    const newNames: string[] = [];
    for (const file of files) {
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const doc = await PDFDocument.load(bytes, { updateMetadata: false });
        const sourceId = crypto.randomUUID();
        sources.current.set(sourceId, { doc, name: file.name });
        newNames.push(file.name);
        doc.getPages().forEach((page, index) => {
          const { width, height } = page.getSize();
          additions.push({
            id: crypto.randomUUID(),
            sourceId,
            sourceIndex: index,
            width,
            height,
            rotation: page.getRotation().angle,
          });
        });
      } catch {
        setError("One PDF could not be opened. It may be encrypted or damaged.");
      }
    }
    if (additions.length) {
      setPages((current) => [...current, ...additions]);
      setNames((current) => [...current, ...newNames]);
    }
  }

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function move(direction: -1 | 1) {
    if (!selected.size) return;
    setPages((current) => {
      const next = [...current];
      const indexes = current
        .map((page, index) => (selected.has(page.id) ? index : -1))
        .filter((index) => index >= 0);
      if (direction === -1) {
        for (const index of indexes) {
          if (index === 0 || selected.has(next[index - 1].id)) continue;
          [next[index - 1], next[index]] = [next[index], next[index - 1]];
        }
      } else {
        for (const index of [...indexes].reverse()) {
          if (index === next.length - 1 || selected.has(next[index + 1].id)) continue;
          [next[index + 1], next[index]] = [next[index], next[index + 1]];
        }
      }
      return next;
    });
  }

  function rotate(delta: number) {
    if (!selected.size) return;
    setPages((current) =>
      current.map((page) =>
        selected.has(page.id)
          ? { ...page, rotation: ((page.rotation + delta) % 360 + 360) % 360 }
          : page,
      ),
    );
  }

  function removeSelected() {
    if (!selected.size) return;
    setPages((current) => current.filter((page) => !selected.has(page.id)));
    setSelected(new Set());
  }

  async function exportPdf() {
    if (!pages.length || busy) return;
    setBusy(true);
    setError("");
    try {
      const out = await PDFDocument.create();
      for (const entry of pages) {
        const source = sources.current.get(entry.sourceId);
        if (!source) continue;
        const [copied] = await out.copyPages(source.doc, [entry.sourceIndex]);
        const page = out.addPage(copied);
        page.setRotation(degrees(entry.rotation));
      }
      const firstName = pages.length ? sources.current.get(pages[0].sourceId)?.name : "";
      const name =
        names.length === 1
          ? pdfFilename(firstName || "document", "organised")
          : "organised.pdf";
      await downloadPdf(out, name);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The PDF could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setPages([]);
    setSelected(new Set());
    setNames([]);
    sources.current.clear();
    setError("");
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept="application/pdf,.pdf"
        multiple
        onFiles={addFiles}
        compact={pages.length > 0}
        title="Drop PDFs or paste here"
        hint="PDF"
      />

      {pages.length ? (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <Stats
              items={[
                { label: "pages", value: String(pages.length) },
                { label: "files", value: String(names.length) },
                { label: "selected", value: String(selected.size) },
              ]}
            />
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                className="btn h-7 px-2 text-xs"
                onClick={() => setSelected(new Set(pages.map((page) => page.id)))}
              >
                Select all
              </button>
              <button
                type="button"
                className="btn h-7 px-2 text-xs"
                disabled={!selected.size}
                onClick={() => setSelected(new Set())}
              >
                Clear
              </button>
              <button
                type="button"
                className="btn h-7 px-2 text-xs"
                disabled={!selected.size}
                onClick={() => move(-1)}
              >
                ← Move
              </button>
              <button
                type="button"
                className="btn h-7 px-2 text-xs"
                disabled={!selected.size}
                onClick={() => move(1)}
              >
                Move →
              </button>
              <button
                type="button"
                className="btn h-7 px-2 text-xs"
                disabled={!selected.size}
                onClick={() => rotate(-90)}
              >
                Rotate −
              </button>
              <button
                type="button"
                className="btn h-7 px-2 text-xs"
                disabled={!selected.size}
                onClick={() => rotate(90)}
              >
                Rotate +
              </button>
              <button
                type="button"
                className="btn h-7 px-2 text-xs text-red-300"
                disabled={!selected.size}
                onClick={removeSelected}
              >
                Delete
              </button>
            </div>
          </div>

          <div className="mt-4 grid max-h-96 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
            {pages.map((page, index) => {
              const source = sources.current.get(page.sourceId);
              return (
                <button
                  key={page.id}
                  type="button"
                  aria-pressed={selected.has(page.id)}
                  onClick={() => toggle(page.id)}
                  className={cn(
                    "flex min-w-0 flex-col items-start gap-1.5 rounded-xl border p-2.5 text-left transition-colors",
                    selected.has(page.id)
                      ? "border-accent/60 bg-accent/[0.08]"
                      : "border-line bg-bg/50 hover:border-line-strong",
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-ink">{index + 1}</span>
                    <span className="rounded border border-line px-1 font-mono text-[9px] uppercase text-muted">
                      {page.rotation}°
                    </span>
                  </div>
                  <div
                    className="mx-auto mb-1 h-12 w-9 rounded-sm border border-line-strong bg-panel"
                    style={{ transform: `rotate(${page.rotation}deg)` }}
                  />
                  <p className="w-full truncate text-[10px] text-muted">
                    {source?.name ?? "PDF"}
                  </p>
                  <p className="font-mono text-[9px] text-muted/70">
                    {Math.round(page.width)}×{Math.round(page.height)} pt
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-4">
            <button type="button" className="btn" onClick={reset}>
              Start over
            </button>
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
