"use client";

import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import { DropZone, Field, Note, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Source = {
  name: string;
  size: number;
  width: number;
  height: number;
  bitmap: ImageBitmap;
  url: string;
};

const clamp = (value: number) => Math.min(20, Math.max(1, Math.round(value)));

export default function ImageSplitter() {
  const [source, setSource] = useState<Source | null>(null);
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const inputUrl = useRef("");
  const bitmap = useRef<ImageBitmap | null>(null);

  useEffect(
    () => () => {
      bitmap.current?.close();
      if (inputUrl.current) URL.revokeObjectURL(inputUrl.current);
    },
    [],
  );

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const decoded = await decodeImage(file);
      bitmap.current?.close();
      bitmap.current = decoded;
      if (inputUrl.current) URL.revokeObjectURL(inputUrl.current);
      inputUrl.current = URL.createObjectURL(file);
      setSource({
        name: file.name,
        size: file.size,
        width: decoded.width,
        height: decoded.height,
        bitmap: decoded,
        url: inputUrl.current,
      });
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
    }
  }

  function reset() {
    bitmap.current?.close();
    bitmap.current = null;
    if (inputUrl.current) URL.revokeObjectURL(inputUrl.current);
    inputUrl.current = "";
    setSource(null);
    setError("");
  }

  async function downloadTiles() {
    if (!source) return;
    const tileWidth = Math.floor(source.width / cols);
    const tileHeight = Math.floor(source.height / rows);
    if (!tileWidth || !tileHeight) {
      setError("This grid leaves an empty tile. Use fewer rows or columns.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const zip = new JSZip();
      const folder = zip.folder(`${baseName(source.name)}-tiles`);
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const canvas = document.createElement("canvas");
          canvas.width = tileWidth;
          canvas.height = tileHeight;
          const context = canvas.getContext("2d");
          if (!context) continue;
          context.drawImage(
            source.bitmap,
            col * tileWidth,
            row * tileHeight,
            tileWidth,
            tileHeight,
            0,
            0,
            tileWidth,
            tileHeight,
          );
          const blob = await canvasToBlob(canvas, "image/png");
          folder?.file(`${baseName(source.name)}-${row + 1}-${col + 1}.png`, blob);
        }
      }
      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(blob, `${baseName(source.name)}-tiles.zip`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The tiles could not be created.");
    } finally {
      setBusy(false);
    }
  }

  const tileWidth = source ? Math.floor(source.width / cols) : 0;
  const tileHeight = source ? Math.floor(source.height / rows) : 0;

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        onFiles={addFile}
        compact={Boolean(source)}
        title="Drop an image or paste here"
        hint="PNG, JPG, WebP"
      />

      {source ? (
        <>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
            <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line bg-panel-2 p-4">
              <div className="relative inline-block max-h-[420px]">
                <img
                  src={source.url}
                  alt="Image with the split grid"
                  className="block max-h-[420px] w-auto max-w-full object-contain"
                />
                <div className="pointer-events-none absolute inset-0" aria-hidden>
                  {Array.from({ length: cols - 1 }, (_, index) => (
                    <span
                      key={`col-${index}`}
                      className="absolute top-0 h-full w-px bg-white/70"
                      style={{ left: `${((index + 1) / cols) * 100}%` }}
                    />
                  ))}
                  {Array.from({ length: rows - 1 }, (_, index) => (
                    <span
                      key={`row-${index}`}
                      className="absolute left-0 h-px w-full bg-white/70"
                      style={{ top: `${((index + 1) / rows) * 100}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-5">
              <Field label="Columns">
                <input
                  type="number"
                  className="field"
                  min={1}
                  max={20}
                  value={cols}
                  onChange={(event) => setCols(clamp(Number(event.target.value)))}
                />
              </Field>
              <Field label="Rows">
                <input
                  type="number"
                  className="field"
                  min={1}
                  max={20}
                  value={rows}
                  onChange={(event) => setRows(clamp(Number(event.target.value)))}
                />
              </Field>
              <Stats
                items={[
                  { label: "tiles", value: `${rows * cols}` },
                  {
                    label: "tile",
                    value: source ? `${tileWidth}×${tileHeight}` : "—",
                  },
                                    { label: "leftover",
                    value: source
                      ? `${source.width - tileWidth * cols}×${source.height - tileHeight * rows}`
                      : "—",
                  },
                ]}
              />
              <div className="rounded-lg border border-line bg-bg p-3 font-mono text-[10px] text-muted">
                {source.width}×{source.height} · {formatBytes(source.size)}
              </div>
              <div className="mt-auto space-y-2">
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  disabled={busy || !tileWidth || !tileHeight}
                  onClick={() => void downloadTiles()}
                >
                  {busy ? "Preparing…" : "Download ZIP"}
                </button>
                <button type="button" className="btn w-full" onClick={reset}>
                  Start over
                </button>
              </div>
            </div>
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
