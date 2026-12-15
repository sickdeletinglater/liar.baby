"use client";

import { useEffect, useRef, useState } from "react";
import { Check, DropZone, Field, Note, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { downloadBlob, downloadText } from "@/lib/utils";

type SheetImage = {
  id: string;
  name: string;
  width: number;
  height: number;
  bitmap: ImageBitmap;
};

type Placement = { name: string; x: number; y: number; w: number; h: number };

/** Sheets larger than this most engines will not decode. */
const MAX_SIDE = 8192;
const MAX_IMAGES = 200;

const clamp = (input: string | number, min: number, max: number) => {
  const value = Number(input);
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
};

export default function SpriteSheet() {
  const [images, setImages] = useState<SheetImage[]>([]);
  const [cell, setCell] = useState(128);
  const [columns, setColumns] = useState(4);
  const [gap, setGap] = useState(8);
  const [padding, setPadding] = useState(8);
  const [colour, setColour] = useState("#ffffff");
  const [transparent, setTransparent] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const held = useRef(new Map<string, ImageBitmap>());
  const output = useRef<HTMLCanvasElement | null>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [sheetSize, setSheetSize] = useState({ width: 0, height: 0 });

  useEffect(
    () => () => {
      held.current.forEach((bitmap) => bitmap.close());
      held.current.clear();
    },
    [],
  );

  useEffect(() => {
    const rows = Math.max(1, Math.ceil(images.length / columns));
    const width = padding * 2 + columns * cell + (columns - 1) * gap;
    const height = padding * 2 + rows * cell + (rows - 1) * gap;
    setSheetSize({ width, height });

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, width);
    canvas.height = Math.max(1, height);
    const context = canvas.getContext("2d");
    if (!context) {
      output.current = null;
      return;
    }
    if (!transparent) {
      context.fillStyle = colour;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    const next: Placement[] = images.map((image, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const scale = Math.min(cell / image.width, cell / image.height);
      const drawWidth = Math.max(1, Math.round(image.width * scale));
      const drawHeight = Math.max(1, Math.round(image.height * scale));
      const x = padding + column * (cell + gap) + Math.round((cell - drawWidth) / 2);
      const y = padding + row * (cell + gap) + Math.round((cell - drawHeight) / 2);
      context.imageSmoothingQuality = "high";
      context.drawImage(image.bitmap, x, y, drawWidth, drawHeight);
      return { name: image.name, x, y, w: drawWidth, h: drawHeight };
    });

    output.current = canvas;
    setPlacements(next);

    const target = preview.current;
    if (target) {
      target.width = canvas.width;
      target.height = canvas.height;
      const targetContext = target.getContext("2d");
      if (targetContext) {
        targetContext.clearRect(0, 0, canvas.width, canvas.height);
        targetContext.drawImage(canvas, 0, 0);
      }
    }
  }, [images, cell, columns, gap, padding, colour, transparent]);

  async function addFiles(files: File[]) {
    setError("");
    const room = MAX_IMAGES - images.length;
    if (room <= 0) {
      setError(`The sheet holds ${MAX_IMAGES} images. Remove a few to add more.`);
      return;
    }
    const added: SheetImage[] = [];
    for (const file of files.slice(0, room)) {
      try {
        const bitmap = await decodeImage(file);
        const id = `${file.name}-${Date.now()}-${added.length}`;
        held.current.set(id, bitmap);
        added.push({ id, name: file.name, width: bitmap.width, height: bitmap.height, bitmap });
      } catch {
        setError("One file could not be read as an image. Try PNG, JPG or WebP.");
      }
    }
    if (added.length) setImages((current) => [...current, ...added]);
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    setImages(next);
  }

  function remove(id: string) {
    held.current.get(id)?.close();
    held.current.delete(id);
    setImages((current) => current.filter((image) => image.id !== id));
  }

  function clear() {
    held.current.forEach((bitmap) => bitmap.close());
    held.current.clear();
    setImages([]);
    setError("");
  }

  const overCap = sheetSize.width > MAX_SIDE || sheetSize.height > MAX_SIDE;
  const rows = Math.ceil(images.length / columns);

  async function downloadPng() {
    const canvas = output.current;
    if (!canvas || overCap) return;
    setBusy(true);
    try {
      const blob = await canvasToBlob(canvas, "image/png");
      downloadBlob(blob, "sprite-sheet.png");
    } finally {
      setBusy(false);
    }
  }

  function downloadAtlas() {
    const atlas = {
      sheet: { width: sheetSize.width, height: sheetSize.height },
      images: placements,
    };
    downloadText(JSON.stringify(atlas, null, 2), "sprite-sheet.json", "application/json");
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        multiple
        onFiles={(files) => void addFiles(files)}
        compact={images.length > 0}
        title="Drop the sprite frames"
        hint="PNG, JPG, WebP. Several files at once."
      />

      {images.length ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="flex min-h-80 flex-col gap-3">
            <div className="flex flex-1 items-center justify-center overflow-hidden rounded-lg border border-line bg-panel-2 p-4">
              <canvas
                ref={preview}
                aria-label="Packed sprite sheet preview"
                className="max-h-[420px] w-auto max-w-full [image-rendering:pixelated]"
              />
            </div>
            <div className="rounded-lg border border-line bg-bg p-3">
              <Stats
                items={[
                  { label: "sheet", value: `${sheetSize.width}×${sheetSize.height}` },
                  { label: "grid", value: `${columns}×${rows}` },
                  { label: "images", value: `${images.length}` },
                ]}
              />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Cell">
                <input
                  type="number"
                  className="field"
                  min={16}
                  max={1024}
                  value={cell}
                  onChange={(event) => setCell(clamp(event.target.value, 16, 1024))}
                />
              </Field>
              <Field label="Columns">
                <input
                  type="number"
                  className="field"
                  min={1}
                  max={32}
                  value={columns}
                  onChange={(event) => setColumns(clamp(event.target.value, 1, 32))}
                />
              </Field>
              <Field label="Gap">
                <input
                  type="number"
                  className="field"
                  min={0}
                  max={128}
                  value={gap}
                  onChange={(event) => setGap(clamp(event.target.value, 0, 128))}
                />
              </Field>
              <Field label="Padding">
                <input
                  type="number"
                  className="field"
                  min={0}
                  max={128}
                  value={padding}
                  onChange={(event) => setPadding(clamp(event.target.value, 0, 128))}
                />
              </Field>
            </div>

            <div className="flex items-end gap-3">
              <Field label="Background" className="flex-1">
                <input
                  type="color"
                  className="field h-9 p-1"
                  value={colour}
                  onChange={(event) => setColour(event.target.value)}
                  aria-label="Sheet background colour"
                  disabled={transparent}
                />
              </Field>
              <Check label="Transparent" checked={transparent} onChange={setTransparent} />
            </div>

            <div className="max-h-64 overflow-y-auto divide-y divide-line rounded-lg border border-line">
              {images.map((image, index) => (
                <div key={image.id} className="flex items-center gap-1.5 px-2 py-1.5">
                  <span className="min-w-0 flex-1 truncate text-xs text-ink">{image.name}</span>
                  <button
                    type="button"
                    className="btn px-1.5 py-0.5 text-[11px]"
                    aria-label={`Move ${image.name} up`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn px-1.5 py-0.5 text-[11px]"
                    aria-label={`Move ${image.name} down`}
                    disabled={index === images.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="btn px-1.5 py-0.5 text-[11px]"
                    aria-label={`Remove ${image.name}`}
                    onClick={() => remove(image.id)}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-auto space-y-2">
              <button
                type="button"
                className="btn btn-primary w-full"
                onClick={() => void downloadPng()}
                disabled={busy || overCap}
              >
                {busy ? "Preparing…" : "Download PNG"}
              </button>
              <button
                type="button"
                className="btn w-full"
                onClick={downloadAtlas}
                disabled={overCap || !placements.length}
              >
                Download atlas JSON
              </button>
              <button type="button" className="btn w-full" onClick={clear}>
                Start over
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {overCap ? (
        <div className="mt-4">
          <Note>
            The sheet is {sheetSize.width}×{sheetSize.height} pixels. The limit is {MAX_SIDE} pixels
            on a side. Use a smaller cell, fewer columns or fewer images.
          </Note>
        </div>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
