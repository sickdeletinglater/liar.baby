"use client";

import { useEffect, useState } from "react";
import { Check, DropZone, Field, Note, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, blankCanvas, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { PHOTO_SHEETS, PHOTO_SIZES, buildPhotoSheet, type PhotoSize } from "@/lib/print/sheets";
import { downloadBlob, formatBytes } from "@/lib/utils";

const DPI = 300;

export default function PassportPhoto() {
  const [file, setFile] = useState<File | null>(null);
  const [sizeId, setSizeId] = useState(PHOTO_SIZES[0].id);
  const [sheetId, setSheetId] = useState(PHOTO_SHEETS[0].id);
  const [cutMarks, setCutMarks] = useState(true);
  const [png, setPng] = useState<Uint8Array | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const size: PhotoSize = PHOTO_SIZES.find((item) => item.id === sizeId) ?? PHOTO_SIZES[0];

  useEffect(() => {
    if (!file) return;
    let active = true;
    setError("");
    setPng(null);

    void (async () => {
      try {
        const bitmap = await decodeImage(file);
        const width = Math.round((size.width / 25.4) * DPI);
        const height = Math.round((size.height / 25.4) * DPI);
        const canvas = blankCanvas(width, height);
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas is not available in this browser.");
        const scale = Math.max(width / bitmap.width, height / bitmap.height);
        const drawWidth = bitmap.width * scale;
        const drawHeight = bitmap.height * scale;
        context.imageSmoothingQuality = "high";
        context.drawImage(
          bitmap,
          (width - drawWidth) / 2,
          (height - drawHeight) / 2,
          drawWidth,
          drawHeight,
        );
        const blob = await canvasToBlob(canvas, "image/png");
        if (!active) return;
        setPng(new Uint8Array(await blob.arrayBuffer()));
        setPreview(canvas.toDataURL("image/png"));
        bitmap.close();
      } catch {
        if (active) setError("This image could not be read. Try a PNG or JPG file.");
      }
    })();

    return () => {
      active = false;
    };
  }, [file, size]);

  async function exportPdf() {
    if (!png || busy) return;
    setBusy(true);
    setError("");
    try {
      const bytes = await buildPhotoSheet({ png, size, sheetId, cutMarks });
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      downloadBlob(blob, "passport-photos.pdf");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The PDF could not be made.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        onFiles={(files) => {
          const next = files[0];
          if (next) setFile(next);
        }}
        compact={Boolean(file)}
        title="Drop a portrait photo or paste here"
        hint="PNG or JPG, head and shoulders"
      />

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <Field label="Photo size">
          <select
            className="field"
            value={sizeId}
            onChange={(event) => setSizeId(event.target.value)}
          >
            {PHOTO_SIZES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Sheet">
          <select
            className="field"
            value={sheetId}
            onChange={(event) => setSheetId(event.target.value)}
          >
            {PHOTO_SHEETS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>
        <div className="flex items-end pb-1">
          <Check label="Add cut marks" checked={cutMarks} onChange={setCutMarks} />
        </div>
      </div>

      {preview ? (
        <div className="mt-5 flex flex-wrap items-end gap-4">
          <img
            src={preview}
            alt="Cropped passport photo"
            className="h-52 w-auto rounded border border-line bg-white"
          />
          <div className="text-[12px] leading-relaxed text-muted">
            <p>
              {size.width} × {size.height} mm at {DPI} dpi
            </p>
            <p>The photo is centre-cropped to the size, not stretched.</p>
            {file ? <p>{formatBytes(file.size)} source</p> : null}
          </div>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-[12px] text-muted">
          The sheet fills with as many copies as fit. Check the photo rules of the office you apply to.
        </p>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!png || busy}
          onClick={() => void exportPdf()}
        >
          {busy ? "Making…" : "Download sheet"}
        </button>
      </div>

      <div className="mt-3">
        <Stats
          items={[
            { label: "size", value: `${size.width} × ${size.height} mm` },
            { label: "sheet", value: PHOTO_SHEETS.find((item) => item.id === sheetId)?.label ?? "" },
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
