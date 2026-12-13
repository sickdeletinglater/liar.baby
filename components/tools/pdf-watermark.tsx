"use client";

import { useEffect, useState } from "react";
import { Check, DropZone, Field, Note, Segmented, Slider, Stats } from "@/components/ui";
import { loadPdf, pdfFilename, pdfBlob } from "@/lib/pdf/core";
import { imageWatermark, renderFirstPage, textWatermark } from "@/lib/pdf/ops";
import { downloadBlob, formatBytes } from "@/lib/utils";

type Mode = "text" | "image";
type Colour = "black" | "white" | "red";

export default function PdfWatermark() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pages, setPages] = useState(0);
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState("CONFIDENTIAL");
  const [size, setSize] = useState(64);
  const [opacity, setOpacity] = useState(0.18);
  const [angle, setAngle] = useState(45);
  const [colour, setColour] = useState<Colour>("black");
  const [tile, setTile] = useState(false);
  const [logo, setLogo] = useState<{ bytes: Uint8Array; type: string; name: string } | null>(null);
  const [preview, setPreview] = useState("");
  const [previewing, setPreviewing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setPreview("");
  }, [file, mode]);

  async function addFile(files: File[]) {
    const next = files[0];
    if (!next) return;
    setError("");
    try {
      const doc = await loadPdf(next);
      setFile(next);
      setPages(doc.getPageCount());
      setBytes(new Uint8Array(await next.arrayBuffer()));
    } catch {
      setFile(null);
      setBytes(null);
      setPages(0);
      setError("This PDF could not be opened. It may be encrypted or damaged.");
    }
  }

  async function addLogo(files: File[]) {
    const next = files[0];
    if (!next) return;
    if (!/image\/(png|jpeg)/.test(next.type)) {
      setError("Use a PNG or JPG image for the watermark.");
      return;
    }
    setLogo({ bytes: new Uint8Array(await next.arrayBuffer()), type: next.type, name: next.name });
    setError("");
  }

  async function build(): Promise<Uint8Array | null> {
    if (!bytes) return null;
    if (mode === "text") {
      return textWatermark(bytes, { text, size, opacity, angle, tile, colour });
    }
    if (!logo) throw new Error("Add a PNG or JPG logo first.");
    return imageWatermark(bytes, { bytes: logo.bytes, type: logo.type }, opacity);
  }

  async function showPreview() {
    if (!bytes || previewing) return;
    setPreviewing(true);
    setError("");
    try {
      const output = await build();
      if (output) setPreview(await renderFirstPage(output));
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
      if (!output) return;
      downloadBlob(pdfBlob(output), pdfFilename(file.name, "watermarked"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The PDF could not be saved.");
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
        title="Drop a PDF or paste here"
        hint="PDF"
      />

      {file ? (
        <>
          <div className="mt-5">
            <Segmented
              label="Watermark type"
              value={mode}
              onChange={setMode}
              options={[
                { value: "text", label: "Text" },
                { value: "image", label: "Image" },
              ]}
            />
          </div>

          {mode === "text" ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Text">
                <input
                  type="text"
                  className="field text-sm"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                />
              </Field>
              <div className="space-y-2">
                <span className="label">Colour</span>
                <Segmented
                  label="Colour"
                  value={colour}
                  onChange={setColour}
                  options={[
                    { value: "black", label: "Black" },
                    { value: "white", label: "White" },
                    { value: "red", label: "Red" },
                  ]}
                />
              </div>
              <Slider
                label="Size"
                value={size}
                min={12}
                max={160}
                onChange={setSize}
                display={`${size} pt`}
              />
              <Slider
                label="Angle"
                value={angle}
                min={-90}
                max={90}
                step={5}
                onChange={setAngle}
                display={`${angle}°`}
              />
              <Check label="Tile across the page" checked={tile} onChange={setTile} />
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <DropZone
                accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                onFiles={(files) => void addLogo(files)}
                compact
                title="Drop a PNG or JPG logo"
                hint={logo ? logo.name : "transparent PNG works best"}
              />
            </div>
          )}

          <div className="mt-4">
            <Slider
              label="Opacity"
              value={Math.round(opacity * 100)}
              min={5}
              max={100}
              onChange={(value) => setOpacity(value / 100)}
              display={`${Math.round(opacity * 100)}%`}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn btn-ghost text-[12px]"
              onClick={() => void showPreview()}
              disabled={previewing}
            >
              {previewing ? "Drawing…" : "Update preview"}
            </button>
            <span className="text-[12px] text-muted">Page 1 of {pages}</span>
          </div>

          {preview ? (
            <img
              src={preview}
              alt="Watermarked first page"
              className="mt-3 w-full max-w-[520px] rounded-lg border border-line bg-white"
            />
          ) : null}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <Stats
              items={[
                { label: "pages", value: String(pages) },
                { label: "file", value: formatBytes(file.size) },
                { label: "opacity", value: `${Math.round(opacity * 100)}%` },
              ]}
            />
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
