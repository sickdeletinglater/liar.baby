"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Field, Segmented, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, blankCanvas, canvasFrom, canvasToBlob } from "@/lib/image/canvas";
import { clampByte, luminance, pixelsOf } from "@/lib/image/pixels";
import { useImageSource } from "@/lib/image/source";
import { baseName, downloadBlob } from "@/lib/utils";

type Format = "png" | "jpeg";

function boxBlur(source: Float32Array, width: number, height: number, radius: number) {
  const size = radius * 2 + 1;
  const horizontal = new Float32Array(source.length);
  const output = new Float32Array(source.length);

  for (let y = 0; y < height; y += 1) {
    const row = y * width;
    let sum = 0;
    for (let offset = -radius; offset <= radius; offset += 1) {
      sum += source[row + Math.min(width - 1, Math.max(0, offset))];
    }
    for (let x = 0; x < width; x += 1) {
      horizontal[row + x] = sum / size;
      sum += source[row + Math.min(width - 1, x + radius + 1)];
      sum -= source[row + Math.max(0, x - radius)];
    }
  }

  for (let x = 0; x < width; x += 1) {
    let sum = 0;
    for (let offset = -radius; offset <= radius; offset += 1) {
      sum += horizontal[Math.min(height - 1, Math.max(0, offset)) * width + x];
    }
    for (let y = 0; y < height; y += 1) {
      output[y * width + x] = sum / size;
      sum += horizontal[Math.min(height - 1, y + radius + 1) * width + x];
      sum -= horizontal[Math.max(0, y - radius) * width + x];
    }
  }

  return output;
}

export default function ImageSharpen() {
  const { source, bitmap, error, load, clear } = useImageSource();
  const [radius, setRadius] = useState(2);
  const [amount, setAmount] = useState(120);
  const [format, setFormat] = useState<Format>("png");
  const [view, setView] = useState<"after" | "before">("after");
  const [busy, setBusy] = useState(false);
  const base = useRef<ImageData | null>(null);
  const sharpened = useRef<HTMLCanvasElement | null>(null);
  const preview = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const image = bitmap.current;
    if (!image) {
      base.current = null;
      sharpened.current = null;
      return;
    }
    const canvas = canvasFrom(image, 1600);
    base.current = pixelsOf(canvas);
    sharpened.current = blankCanvas(canvas.width, canvas.height);
  }, [source, bitmap]);

  useEffect(() => {
    const data = base.current;
    const output = sharpened.current;
    const canvas = preview.current;
    if (!data || !output || !canvas) return;

    const timer = window.setTimeout(() => {
      const gray = new Float32Array(data.width * data.height);
      for (let index = 0; index < gray.length; index += 1) {
        const offset = index * 4;
        gray[index] = luminance(data.data[offset], data.data[offset + 1], data.data[offset + 2]);
      }
      const blurred = boxBlur(gray, data.width, data.height, Math.max(1, Math.round(radius)));
      const pixels = new ImageData(new Uint8ClampedArray(data.data), data.width, data.height);
      const strength = amount / 100;

      for (let index = 0; index < gray.length; index += 1) {
        const delta = (gray[index] - blurred[index]) * strength;
        const offset = index * 4;
        pixels.data[offset] = clampByte(pixels.data[offset] + delta);
        pixels.data[offset + 1] = clampByte(pixels.data[offset + 1] + delta);
        pixels.data[offset + 2] = clampByte(pixels.data[offset + 2] + delta);
      }

      const context = output.getContext("2d");
      if (context) context.putImageData(pixels, 0, 0);

      canvas.width = data.width;
      canvas.height = data.height;
      const viewContext = canvas.getContext("2d");
      if (!viewContext) return;
      if (view === "before") viewContext.putImageData(data, 0, 0);
      else viewContext.drawImage(output, 0, 0);
    }, 150);

    return () => window.clearTimeout(timer);
  }, [source, radius, amount, view, bitmap]);

  async function download() {
    const canvas = sharpened.current;
    if (!canvas || !source) return;
    setBusy(true);
    try {
      const blob = await canvasToBlob(canvas, `image/${format}`, format === "jpeg" ? 0.92 : undefined);
      downloadBlob(blob, `${baseName(source.name)}-sharp.${format === "jpeg" ? "jpg" : "png"}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        onFiles={(files) => void load(files[0])}
        compact={Boolean(source)}
        title="Drop an image or paste here"
        hint="PNG, JPG, WebP"
      />

      {source ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
          <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line bg-panel-2 p-4">
            <canvas
              ref={preview}
              aria-label="Sharpened preview"
              className="max-h-[420px] w-auto max-w-full object-contain"
            />
          </div>

          <div className="flex flex-col gap-5">
            <Segmented
              label="Preview"
              value={view}
              onChange={setView}
              options={[
                { value: "after", label: "Sharpened" },
                { value: "before", label: "Original" },
              ]}
            />

            <Slider
              label="Radius"
              value={radius}
              min={1}
              max={6}
              onChange={setRadius}
              display={`${radius} px`}
            />
            <Slider
              label="Amount"
              value={amount}
              min={0}
              max={300}
              step={10}
              onChange={setAmount}
              display={`${amount}%`}
            />

            <Field label="Format">
              <select
                className="field"
                value={format}
                onChange={(event) => setFormat(event.target.value as Format)}
              >
                <option value="png">PNG</option>
                <option value="jpeg">JPG</option>
              </select>
            </Field>

            <div className="rounded-md border border-line bg-bg p-3">
              <Stats
                items={[
                  { label: "size", value: `${source.width}×${source.height}` },
                  { label: "radius", value: `${radius} px` },
                  { label: "amount", value: `${amount}%` },
                ]}
              />
            </div>

            <div className="mt-auto space-y-2">
              <button
                type="button"
                className="btn btn-primary w-full"
                onClick={() => void download()}
                disabled={busy}
              >
                Download
              </button>
              <button type="button" className="btn w-full" onClick={clear}>
                Start over
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {error ? <p className="mt-4 text-sm text-red-500">{error}</p> : null}
    </div>
  );
}
