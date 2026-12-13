"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { CopyButton, DropZone, Note, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, decodeImage } from "@/lib/image/canvas";
import {
  closestName,
  formatHsl,
  formatRgb,
  rgbToHex,
  readableText,
} from "@/lib/colour/core";
import { formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; width: number; height: number };
type Pixel = { x: number; y: number; hex: string };

export default function PixelPicker() {
  const [source, setSource] = useState<Source | null>(null);
  const [hover, setHover] = useState<Pixel | null>(null);
  const [picked, setPicked] = useState<Pixel | null>(null);
  const [error, setError] = useState("");
  const imageRef = useRef<HTMLCanvasElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lensRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!source) return;
    const display = canvasRef.current;
    const image = imageRef.current;
    if (!display || !image) return;
    display.width = image.width;
    display.height = image.height;
    const context = display.getContext("2d", { willReadFrequently: true });
    context?.drawImage(image, 0, 0);
  }, [source]);

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const bitmap = await decodeImage(file);
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 900 / bitmap.width, 900 / bitmap.height);
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("Canvas is not available in this browser.");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      imageRef.current = canvas;
      setHover(null);
      setPicked(null);
      setSource({
        name: file.name,
        size: file.size,
        width: canvas.width,
        height: canvas.height,
      });
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
    }
  }

  function inspect(event: ReactPointerEvent<HTMLCanvasElement>): Pixel | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = Math.min(canvas.width - 1, Math.max(0, Math.floor(((event.clientX - rect.left) / rect.width) * canvas.width)));
    const y = Math.min(canvas.height - 1, Math.max(0, Math.floor(((event.clientY - rect.top) / rect.height) * canvas.height)));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    const data = context.getImageData(x, y, 1, 1).data;
    const pixel = { x, y, hex: rgbToHex(data[0] ?? 0, data[1] ?? 0, data[2] ?? 0) };
    setHover(pixel);
    drawLens(canvas, x, y);
    return pixel;
  }

  function drawLens(canvas: HTMLCanvasElement, x: number, y: number) {
    const lens = lensRef.current;
    const context = lens?.getContext("2d");
    if (!lens || !context) return;
    context.imageSmoothingEnabled = false;
    context.clearRect(0, 0, lens.width, lens.height);
    context.drawImage(canvas, x - 4, y - 4, 9, 9, 0, 0, lens.width, lens.height);
    context.strokeStyle = "#a855f7";
    context.lineWidth = 2;
    context.strokeRect(48, 48, 12, 12);
  }

  function reset() {
    imageRef.current = null;
    setSource(null);
    setHover(null);
    setPicked(null);
    setError("");
  }

  const active = hover ?? picked;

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
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_200px]">
          <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-xl border border-line bg-bg/40 p-3">
            <canvas
              ref={canvasRef}
              className="h-auto max-h-[420px] w-full object-contain"
              onPointerMove={inspect}
              onPointerDown={(event) => {
                const pixel = inspect(event);
                if (pixel) setPicked(pixel);
              }}
              role="img"
              aria-label="Image to pick pixels from"
            />
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-line bg-bg/40 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="label">Lens</span>
                <span className="font-mono text-[10px] text-muted">
                  {active ? `${active.x}, ${active.y}` : "9×9"}
                </span>
              </div>
              <canvas
                ref={lensRef}
                width={108}
                height={108}
                className="mx-auto mt-2 h-24 w-24 rounded border border-line"
                style={{ imageRendering: "pixelated" }}
                aria-label="Pixel magnifier"
              />
            </div>

            <div
              className="rounded-xl border border-line p-3"
              style={
                active
                  ? { backgroundColor: active.hex, color: readableText(active.hex) }
                  : undefined
              }
            >
              <p className="font-mono text-sm">{active ? active.hex : "Move over the image"}</p>
              <p className="mt-1 text-[11px] opacity-80">
                {active ? closestName(active.hex) : "Click to keep a colour"}
              </p>
            </div>

            {picked ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted">RGB</span>
                  <span className="font-mono text-ink">{formatRgb(picked.hex)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted">HSL</span>
                  <span className="font-mono text-ink">{formatHsl(picked.hex)}</span>
                </div>
                <CopyButton value={picked.hex} label="Copy hex" className="w-full" />
              </div>
            ) : null}

            <Stats
              items={[
                { label: "size", value: `${source.width}×${source.height}` },
                { label: "file", value: formatBytes(source.size) },
              ]}
            />
            <button type="button" className="btn w-full" onClick={reset}>
              Start over
            </button>
          </div>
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
