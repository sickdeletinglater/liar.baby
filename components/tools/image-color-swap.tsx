"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Field, Slider, Stats } from "@/components/ui";
import { ColourInput } from "@/components/ui/colour-input";
import { IMAGE_ACCEPT, canvasFrom, canvasToBlob } from "@/lib/image/canvas";
import { pixelsOf } from "@/lib/image/pixels";
import { useImageSource } from "@/lib/image/source";
import { normaliseHex, rgbToHex } from "@/lib/colour/core";
import { baseName, downloadBlob } from "@/lib/utils";

type Format = "png" | "jpeg";

export default function ImageColorSwap() {
  const { source, bitmap, error, load, clear } = useImageSource();
  const [from, setFrom] = useState("#1b1b1f");
  const [to, setTo] = useState("#ff4d6d");
  const [tolerance, setTolerance] = useState(12);
  const [format, setFormat] = useState<Format>("png");
  const [busy, setBusy] = useState(false);
  const base = useRef<ImageData | null>(null);
  const preview = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const image = bitmap.current;
    if (!image) {
      base.current = null;
      return;
    }
    const canvas = canvasFrom(image, 1800);
    base.current = pixelsOf(canvas);
  }, [source, bitmap]);

  useEffect(() => {
    const data = base.current;
    const canvas = preview.current;
    if (!data || !canvas) return;
    canvas.width = data.width;
    canvas.height = data.height;
    const context = canvas.getContext("2d");
    if (!context) return;

    const source = normaliseHex(from);
    const target = normaliseHex(to);
    const fromRgb = [1, 3, 5].map((index) => Number.parseInt(source.slice(index, index + 2), 16));
    const toRgb = [1, 3, 5].map((index) => Number.parseInt(target.slice(index, index + 2), 16));
    const limit = (tolerance / 100) * 441.67;
    const pixels = new ImageData(new Uint8ClampedArray(data.data), data.width, data.height);

    for (let index = 0; index < pixels.data.length; index += 4) {
      const dr = pixels.data[index] - fromRgb[0];
      const dg = pixels.data[index + 1] - fromRgb[1];
      const db = pixels.data[index + 2] - fromRgb[2];
      if (Math.sqrt(dr * dr + dg * dg + db * db) <= limit) {
        pixels.data[index] = toRgb[0];
        pixels.data[index + 1] = toRgb[1];
        pixels.data[index + 2] = toRgb[2];
      }
    }

    context.putImageData(pixels, 0, 0);
  }, [source, from, to, tolerance, bitmap]);

  async function download() {
    const canvas = preview.current;
    if (!canvas || !source) return;
    setBusy(true);
    try {
      const blob = await canvasToBlob(canvas, `image/${format}`, format === "jpeg" ? 0.92 : undefined);
      downloadBlob(blob, `${baseName(source.name)}-swap.${format === "jpeg" ? "jpg" : "png"}`);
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
        hint="Click the preview to pick the colour to replace"
      />

      {source ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
          <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line bg-panel-2 p-4">
            <canvas
              ref={preview}
              aria-label="Colour swap preview"
              className="max-h-[420px] w-auto max-w-full cursor-crosshair object-contain"
              onClick={(event) => {
                const data = base.current;
                const canvas = event.currentTarget;
                if (!data) return;
                const rect = canvas.getBoundingClientRect();
                const x = Math.min(
                  data.width - 1,
                  Math.max(0, Math.floor(((event.clientX - rect.left) / rect.width) * data.width)),
                );
                const y = Math.min(
                  data.height - 1,
                  Math.max(0, Math.floor(((event.clientY - rect.top) / rect.height) * data.height)),
                );
                const offset = (y * data.width + x) * 4;
                setFrom(rgbToHex(data.data[offset], data.data[offset + 1], data.data[offset + 2]));
              }}
            />
          </div>

          <div className="flex flex-col gap-5">
            <Field label="Replace this colour" hint="click the preview">
              <ColourInput label="Source colour" value={from} onChange={setFrom} />
            </Field>

            <Field label="With this colour">
              <ColourInput label="Target colour" value={to} onChange={setTo} />
            </Field>

            <Slider
              label="Tolerance"
              value={tolerance}
              min={0}
              max={100}
              onChange={setTolerance}
              display={`${tolerance}%`}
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
                  { label: "source", value: from },
                  { label: "target", value: to },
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
