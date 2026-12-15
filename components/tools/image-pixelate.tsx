"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, blankCanvas, canvasToBlob } from "@/lib/image/canvas";
import { useImageSource } from "@/lib/image/source";
import { baseName, formatBytes, downloadBlob } from "@/lib/utils";

type Mode = "pixelate" | "blur";

const MODES: { value: Mode; label: string }[] = [
  { value: "pixelate", label: "Pixelate" },
  { value: "blur", label: "Blur" },
];

/** The working canvas is capped so a very large photo does not stall the tab. */
const MAX_SIDE = 4000;

export default function ImagePixelate() {
  const { source, bitmap, error, load, clear } = useImageSource();
  const [mode, setMode] = useState<Mode>("pixelate");
  const [block, setBlock] = useState(16);
  const [radius, setRadius] = useState(10);
  const [busy, setBusy] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const preview = useRef<HTMLCanvasElement>(null);
  const output = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const image = bitmap.current;
    if (!image) {
      output.current = null;
      setSize({ width: 0, height: 0 });
      return;
    }

    const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    const canvas = blankCanvas(width, height);
    const context = canvas.getContext("2d");
    if (!context) return;

    if (mode === "pixelate") {
      const small = blankCanvas(
        Math.max(1, Math.round(width / block)),
        Math.max(1, Math.round(height / block)),
      );
      const smallContext = small.getContext("2d");
      if (smallContext) {
        smallContext.imageSmoothingEnabled = true;
        smallContext.drawImage(image, 0, 0, small.width, small.height);
        context.imageSmoothingEnabled = false;
        context.drawImage(small, 0, 0, width, height);
      }
    } else {
      // Draw once sharp, then once blurred on top, so the edges keep their pixels.
      context.drawImage(image, 0, 0, width, height);
      context.filter = `blur(${radius}px)`;
      context.drawImage(image, 0, 0, width, height);
      context.filter = "none";
    }

    output.current = canvas;
    setSize({ width, height });

    const target = preview.current;
    if (target) {
      target.width = width;
      target.height = height;
      const targetContext = target.getContext("2d");
      if (targetContext) {
        targetContext.clearRect(0, 0, width, height);
        targetContext.drawImage(canvas, 0, 0);
      }
    }
  }, [source, bitmap, mode, block, radius]);

  async function download() {
    const canvas = output.current;
    if (!canvas || !source) return;
    setBusy(true);
    try {
      const blob = await canvasToBlob(canvas, "image/png");
      downloadBlob(blob, `${baseName(source.name)}-${mode === "blur" ? "blur" : "pixelated"}.png`);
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
        title="Drop a photo or paste here"
        hint="PNG, JPG, WebP"
      />

      {source ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
          <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line bg-panel-2 p-4">
            <canvas
              ref={preview}
              aria-label="Preview of the pixelated image"
              className="max-h-[420px] w-auto max-w-full"
            />
          </div>

          <div className="flex flex-col gap-5">
            <Segmented label="Effect" value={mode} onChange={setMode} options={MODES} />

            {mode === "pixelate" ? (
              <Slider
                label="Block size"
                value={block}
                min={2}
                max={64}
                onChange={setBlock}
                display={`${block} px`}
              />
            ) : (
              <Slider
                label="Blur radius"
                value={radius}
                min={1}
                max={40}
                onChange={setRadius}
                display={`${radius} px`}
              />
            )}

            <div className="rounded-md border border-line bg-bg p-3">
              <Stats
                items={[
                  { label: "source", value: `${source.width}×${source.height}` },
                  { label: "output", value: `${size.width}×${size.height}` },
                  { label: "file", value: formatBytes(source.size) },
                ]}
              />
            </div>

            <div className="mt-auto space-y-2">
              <button
                type="button"
                className="btn btn-primary w-full"
                onClick={() => void download()}
                disabled={busy || !size.width}
              >
                {busy ? "Preparing…" : "Download PNG"}
              </button>
              <button type="button" className="btn w-full" onClick={clear}>
                Start over
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      {source ? (
        <div className="mt-4">
          <Note>
            A mosaic or blur hides detail, but it does not find faces and it never hides a whole
            person. Check the result at full size before you share it.
          </Note>
        </div>
      ) : null}
    </div>
  );
}
