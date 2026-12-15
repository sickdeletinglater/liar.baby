"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Check, DropZone, Field, Note, Segmented, Slider, Stats } from "@/components/ui";
import { loadPdf, pdfBlob, pdfFilename } from "@/lib/pdf/core";
import { renderFirstPage } from "@/lib/pdf/ops";
import { signPdf } from "@/lib/pdf/extra";
import { downloadBlob, formatBytes } from "@/lib/utils";

type Signature = { bytes: Uint8Array; type: "png" | "jpg"; label: string };

export default function PdfSigner() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pages, setPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [everyPage, setEveryPage] = useState(false);
  const [horizontal, setHorizontal] = useState<"left" | "center" | "right">("right");
  const [vertical, setVertical] = useState<"top" | "middle" | "bottom">("bottom");
  const [width, setWidth] = useState(28);
  const [margin, setMargin] = useState(4);
  const [signature, setSignature] = useState<Signature | null>(null);
  const [preview, setPreview] = useState("");
  const [previewing, setPreviewing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pad = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  useEffect(() => {
    setPreview("");
  }, [signature, horizontal, vertical, width, margin, pageNumber, everyPage]);

  async function addFile(files: File[]) {
    const next = files[0];
    if (!next) return;
    setError("");
    setPreview("");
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
      setError("This PDF could not be opened. It may be locked with a password. Use PDF Unlock first.");
    }
  }

  function point(event: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function startDraw(event: ReactPointerEvent<HTMLCanvasElement>) {
    const context = event.currentTarget.getContext("2d");
    if (!context) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = true;
    const spot = point(event);
    context.beginPath();
    context.moveTo(spot.x, spot.y);
  }

  function moveDraw(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const context = event.currentTarget.getContext("2d");
    if (!context) return;
    const spot = point(event);
    context.lineTo(spot.x, spot.y);
    context.stroke();
  }

  async function endDraw() {
    if (!drawing.current) return;
    drawing.current = false;
    const canvas = pad.current;
    if (!canvas) return;
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return;
    setSignature({
      bytes: new Uint8Array(await blob.arrayBuffer()),
      type: "png",
      label: "Drawn signature",
    });
    setError("");
  }

  async function addSignatureImage(files: File[]) {
    const next = files[0];
    if (!next) return;
    const png = /png/i.test(next.type) || /\.png$/i.test(next.name);
    const jpeg = /jpe?g/i.test(next.type) || /\.jpe?g$/i.test(next.name);
    if (!png && !jpeg) {
      setError("Use a PNG or JPG image for the signature.");
      return;
    }
    setSignature({
      bytes: new Uint8Array(await next.arrayBuffer()),
      type: png ? "png" : "jpg",
      label: next.name,
    });
    setError("");
  }

  async function build(): Promise<Uint8Array | null> {
    if (!bytes || !signature) return null;
    return signPdf(bytes, { bytes: signature.bytes, type: signature.type }, {
      page: everyPage ? "all" : pageNumber,
      position: { x: horizontal, y: vertical },
      widthRatio: width / 100,
      marginRatio: margin / 100,
    });
  }

  async function showPreview() {
    if (previewing) return;
    setPreviewing(true);
    setError("");
    try {
      const output = await build();
      if (!output) {
        setError("Add a PDF and a signature first.");
        return;
      }
      setPreview(await renderFirstPage(output));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The preview could not be drawn.");
    } finally {
      setPreviewing(false);
    }
  }

  async function exportPdf() {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    try {
      const output = await build();
      if (!output) {
        setError("Add a PDF and a signature first.");
        return;
      }
      downloadBlob(pdfBlob(output), pdfFilename(file.name, "signed"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The signed PDF could not be saved.");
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
        title="Drop the PDF to sign"
        hint="PDF. It stays in your browser."
      />

      {file ? (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_1fr]">
            <div>
              <span className="label">Draw a signature</span>
              <canvas
                ref={pad}
                width={640}
                height={200}
                className="mt-1.5 h-[120px] w-full cursor-crosshair touch-none rounded-xl border border-line bg-white"
                onPointerDown={startDraw}
                onPointerMove={moveDraw}
                onPointerUp={() => void endDraw()}
                onPointerCancel={() => void endDraw()}
                aria-label="Signature drawing pad"
              />
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className="btn px-2.5 py-1 text-[11px]"
                  onClick={() => {
                    const canvas = pad.current;
                    const context = canvas?.getContext("2d");
                    if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height);
                    setSignature(null);
                  }}
                >
                  Clear pad
                </button>
                <span className="text-[11px] text-muted">
                  {signature ? signature.label : "or drop a PNG of your signature below"}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <DropZone
                accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                onFiles={(files) => void addSignatureImage(files)}
                compact
                title="Drop a signature image"
                hint="PNG with a clear background works best"
              />
              <Field label="Page" hint={pages ? `1 to ${pages}` : undefined}>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    className="field w-24 text-sm"
                    min={1}
                    max={Math.max(1, pages)}
                    value={pageNumber}
                    disabled={everyPage}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      setPageNumber(
                        Number.isFinite(value) ? Math.min(Math.max(1, value), pages || 1) : 1,
                      );
                    }}
                  />
                  <Check label="Sign every page" checked={everyPage} onChange={setEveryPage} />
                </div>
              </Field>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="label">Placement across</span>
              <Segmented
                label="Placement across"
                value={horizontal}
                onChange={setHorizontal}
                options={[
                  { value: "left", label: "Left" },
                  { value: "center", label: "Centre" },
                  { value: "right", label: "Right" },
                ]}
              />
            </div>
            <div className="space-y-2">
              <span className="label">Placement down</span>
              <Segmented
                label="Placement down"
                value={vertical}
                onChange={setVertical}
                options={[
                  { value: "top", label: "Top" },
                  { value: "middle", label: "Middle" },
                  { value: "bottom", label: "Bottom" },
                ]}
              />
            </div>
            <Slider
              label="Signature width"
              value={width}
              min={10}
              max={80}
              onChange={setWidth}
              display={`${width}% of the page`}
            />
            <Slider
              label="Margin"
              value={margin}
              min={0}
              max={20}
              onChange={setMargin}
              display={`${margin}%`}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn btn-ghost text-[12px]"
              onClick={() => void showPreview()}
              disabled={previewing || !signature}
            >
              {previewing ? "Drawing…" : "Update preview"}
            </button>
            <span className="text-[12px] text-muted">
              {everyPage ? `All ${pages} pages` : `Page ${pageNumber} of ${pages}`}
            </span>
          </div>

          {preview ? (
            <img
              src={preview}
              alt="Preview of the signed first page"
              className="mt-3 w-full max-w-[520px] rounded-lg border border-line bg-white"
            />
          ) : null}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <Stats
              items={[
                { label: "pages", value: String(pages) },
                { label: "file", value: formatBytes(file.size) },
                { label: "signature", value: signature ? signature.type.toUpperCase() : "none" },
              ]}
            />
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || !signature}
              onClick={() => void exportPdf()}
            >
              {busy ? "Signing…" : "Sign and download"}
            </button>
          </div>
        </>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
        The signature is drawn onto the page as an image. The rest of the PDF stays as it is, and
        nothing is uploaded.
      </p>
    </div>
  );
}
