"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Field, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob } from "@/lib/image/canvas";
import { useImageSource } from "@/lib/image/source";
import { baseName, downloadBlob } from "@/lib/utils";

type Format = "png" | "jpeg";

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

export default function ImageBorder() {
  const { source, bitmap, error, load, clear } = useImageSource();
  const [border, setBorder] = useState(32);
  const [colour, setColour] = useState("#f4f4f2");
  const [radius, setRadius] = useState(24);
  const [format, setFormat] = useState<Format>("png");
  const [busy, setBusy] = useState(false);
  const preview = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const image = bitmap.current;
    const canvas = preview.current;
    if (!image || !canvas) return;
    const size = Math.round(border);
    canvas.width = image.width + size * 2;
    canvas.height = image.height + size * 2;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = colour;
    roundedRect(context, 0, 0, canvas.width, canvas.height, radius);
    context.fill();
    context.save();
    roundedRect(context, size, size, image.width, image.height, Math.max(0, radius - size));
    context.clip();
    context.drawImage(image, size, size);
    context.restore();
  }, [source, border, colour, radius, bitmap]);

  async function download() {
    const canvas = preview.current;
    if (!canvas || !source) return;
    setBusy(true);
    try {
      const blob = await canvasToBlob(canvas, `image/${format}`, format === "jpeg" ? 0.92 : undefined);
      downloadBlob(blob, `${baseName(source.name)}-border.${format === "jpeg" ? "jpg" : "png"}`);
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
              aria-label="Image with border"
              className="max-h-[420px] w-auto max-w-full object-contain"
            />
          </div>

          <div className="flex flex-col gap-5">
            <Slider
              label="Border width"
              value={border}
              min={0}
              max={200}
              onChange={setBorder}
              display={`${border} px`}
            />
            <Slider
              label="Corner radius"
              value={radius}
              min={0}
              max={200}
              onChange={setRadius}
              display={`${radius} px`}
            />

            <Field label="Border colour">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  className="h-9 w-10 cursor-pointer rounded-lg border border-line bg-bg p-1"
                  value={colour}
                  onChange={(event) => setColour(event.target.value)}
                  aria-label="Border colour"
                />
                <input
                  className="field flex-1 font-mono text-xs"
                  value={colour}
                  onChange={(event) => setColour(event.target.value)}
                  aria-label="Border hex"
                />
              </div>
            </Field>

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
                  { label: "source", value: `${source.width}×${source.height}` },
                  {
                    label: "output",
                    value: `${source.width + border * 2}×${source.height + border * 2}`,
                  },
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
