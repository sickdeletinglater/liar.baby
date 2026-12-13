"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Field, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, blankCanvas, canvasFrom, canvasToBlob } from "@/lib/image/canvas";
import { pixelsOf } from "@/lib/image/pixels";
import { useImageSource } from "@/lib/image/source";
import { rgbToHex } from "@/lib/colour/core";
import { baseName, downloadBlob } from "@/lib/utils";

const paletteSizes = [0, 4, 8, 16, 32];

function quantise(data: ImageData, colours: number): { pixels: ImageData; palette: string[] } {
  if (colours === 0) return { pixels: data, palette: [] };

  const counts = new Map<number, number>();
  for (let index = 0; index < data.data.length; index += 4) {
    const key =
      ((data.data[index] >> 3) << 10) | ((data.data[index + 1] >> 3) << 5) | (data.data[index + 2] >> 3);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const palette = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, colours)
    .map(([key]) => {
      const red = ((key >> 10) & 31) << 3;
      const green = ((key >> 5) & 31) << 3;
      const blue = (key & 31) << 3;
      return [red + 4, green + 4, blue + 4] as const;
    });

  const pixels = new ImageData(new Uint8ClampedArray(data.data), data.width, data.height);
  for (let index = 0; index < pixels.data.length; index += 4) {
    let best = palette[0];
    let bestDistance = Infinity;
    for (const colour of palette) {
      const dr = pixels.data[index] - colour[0];
      const dg = pixels.data[index + 1] - colour[1];
      const db = pixels.data[index + 2] - colour[2];
      const distance = dr * dr + dg * dg + db * db;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = colour;
      }
    }
    pixels.data[index] = best[0];
    pixels.data[index + 1] = best[1];
    pixels.data[index + 2] = best[2];
  }

  return {
    pixels,
    palette: palette.map((colour) => rgbToHex(colour[0], colour[1], colour[2])),
  };
}

export default function PixelArtScaler() {
  const { source, bitmap, error, load, clear } = useImageSource();
  const [scale, setScale] = useState(4);
  const [colours, setColours] = useState(0);
  const [busy, setBusy] = useState(false);
  const [palette, setPalette] = useState<string[]>([]);
  const [outputSize, setOutputSize] = useState({ width: 0, height: 0 });
  const base = useRef<ImageData | null>(null);
  const output = useRef<HTMLCanvasElement | null>(null);
  const preview = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const image = bitmap.current;
    if (!image) {
      base.current = null;
      return;
    }
    base.current = pixelsOf(canvasFrom(image, 1200));
  }, [source, bitmap]);

  useEffect(() => {
    const data = base.current;
    const canvas = preview.current;
    if (!data || !canvas) return;

    const limit = Math.min(scale, Math.floor(4096 / Math.max(data.width, data.height))) || 1;
    const { pixels, palette: used } = quantise(data, colours);
    const flat = blankCanvas(data.width, data.height);
    flat.getContext("2d")?.putImageData(pixels, 0, 0);

    canvas.width = data.width * limit;
    canvas.height = data.height * limit;
    const context = canvas.getContext("2d");
    if (context) {
      context.imageSmoothingEnabled = false;
      context.drawImage(flat, 0, 0, canvas.width, canvas.height);
    }

    output.current = canvas;
    setPalette(used);
    setOutputSize({ width: canvas.width, height: canvas.height });
  }, [source, scale, colours, bitmap]);

  async function download() {
    const canvas = output.current;
    if (!canvas || !source) return;
    setBusy(true);
    try {
      const blob = await canvasToBlob(canvas, "image/png");
      downloadBlob(blob, `${baseName(source.name)}-${scale}x.png`);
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
        title="Drop pixel art or paste here"
        hint="PNG, GIF or WebP"
      />

      {source ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
          <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line bg-panel-2 p-4">
            <canvas
              ref={preview}
              aria-label="Scaled pixel art"
              className="max-h-[420px] w-auto max-w-full [image-rendering:pixelated]"
            />
          </div>

          <div className="flex flex-col gap-5">
            <Slider
              label="Scale"
              value={scale}
              min={2}
              max={16}
              onChange={setScale}
              display={`${scale}×`}
            />

            <Field label="Palette" hint="0 = keep colours">
              <select
                className="field"
                value={colours}
                onChange={(event) => setColours(Number(event.target.value))}
              >
                {paletteSizes.map((size) => (
                  <option key={size} value={size}>
                    {size === 0 ? "Original colours" : `${size} colours`}
                  </option>
                ))}
              </select>
            </Field>

            {palette.length ? (
              <div className="flex flex-wrap gap-1.5">
                {palette.map((colour) => (
                  <span
                    key={colour}
                    className="h-5 w-5 rounded border border-line"
                    style={{ backgroundColor: colour }}
                    title={colour}
                  />
                ))}
              </div>
            ) : null}

            <div className="rounded-md border border-line bg-bg p-3">
              <Stats
                items={[
                  { label: "source", value: `${source.width}×${source.height}` },
                  { label: "output", value: `${outputSize.width}×${outputSize.height}` },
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
                Download PNG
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
