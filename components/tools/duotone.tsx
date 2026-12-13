"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Field, Slider, Stats } from "@/components/ui";
import { ColourInput } from "@/components/ui/colour-input";
import { IMAGE_ACCEPT, canvasFrom, canvasToBlob } from "@/lib/image/canvas";
import { pixelsOf, clampByte, luminance } from "@/lib/image/pixels";
import { useImageSource } from "@/lib/image/source";
import { normaliseHex } from "@/lib/colour/core";
import { baseName, downloadBlob } from "@/lib/utils";

type Format = "png" | "jpeg";

function channels(hex: string): [number, number, number] {
  const value = normaliseHex(hex);
  return [1, 3, 5].map((index) => Number.parseInt(value.slice(index, index + 2), 16)) as [
    number,
    number,
    number,
  ];
}

export default function Duotone() {
  const { source, bitmap, error, load, clear } = useImageSource();
  const [shadow, setShadow] = useState("#1a0b2e");
  const [highlight, setHighlight] = useState("#ffd6a5");
  const [contrast, setContrast] = useState(100);
  const [midpoint, setMidpoint] = useState(0);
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
    base.current = pixelsOf(canvasFrom(image, 1800));
  }, [source, bitmap]);

  useEffect(() => {
    const data = base.current;
    const canvas = preview.current;
    if (!data || !canvas) return;
    canvas.width = data.width;
    canvas.height = data.height;
    const context = canvas.getContext("2d");
    if (!context) return;

    const low = channels(shadow);
    const high = channels(highlight);
    const gain = 0.4 + contrast / 100;
    const shift = midpoint / 100;
    const pixels = new ImageData(new Uint8ClampedArray(data.data), data.width, data.height);

    for (let index = 0; index < pixels.data.length; index += 4) {
      const brightness = luminance(
        pixels.data[index],
        pixels.data[index + 1],
        pixels.data[index + 2],
      );
      const value = Math.min(1, Math.max(0, (brightness / 255 - 0.5 - shift) * gain + 0.5));
      pixels.data[index] = clampByte(low[0] + (high[0] - low[0]) * value);
      pixels.data[index + 1] = clampByte(low[1] + (high[1] - low[1]) * value);
      pixels.data[index + 2] = clampByte(low[2] + (high[2] - low[2]) * value);
    }

    context.putImageData(pixels, 0, 0);
  }, [source, shadow, highlight, contrast, midpoint, bitmap]);

  async function download() {
    const canvas = preview.current;
    if (!canvas || !source) return;
    setBusy(true);
    try {
      const blob = await canvasToBlob(canvas, `image/${format}`, format === "jpeg" ? 0.92 : undefined);
      downloadBlob(blob, `${baseName(source.name)}-duotone.${format === "jpeg" ? "jpg" : "png"}`);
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
              aria-label="Duotone preview"
              className="max-h-[420px] w-auto max-w-full object-contain"
            />
          </div>

          <div className="flex flex-col gap-5">
            <Field label="Shadows">
              <ColourInput label="Shadow colour" value={shadow} onChange={setShadow} />
            </Field>
            <Field label="Highlights">
              <ColourInput label="Highlight colour" value={highlight} onChange={setHighlight} />
            </Field>

            <Slider
              label="Contrast"
              value={contrast}
              min={0}
              max={300}
              step={5}
              onChange={setContrast}
              display={`${contrast}%`}
            />
            <Slider
              label="Midtones"
              value={midpoint}
              min={-40}
              max={40}
              onChange={setMidpoint}
              display={`${midpoint > 0 ? "+" : ""}${midpoint}`}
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
                  { label: "shadow", value: shadow },
                  { label: "highlight", value: highlight },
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
