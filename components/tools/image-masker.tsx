"use client";

import { useEffect, useRef, useState } from "react";
import { Check, DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasFrom, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { MASK_SHAPES, drawMaskShape, type MaskShape } from "@/lib/image/mask";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; width: number; height: number };
type Background = "transparent" | "white" | "black";

export default function ImageMasker() {
  const [source, setSource] = useState<Source | null>(null);
  const [preview, setPreview] = useState("");
  const [blob, setBlob] = useState<Blob | null>(null);
  const [shape, setShape] = useState<MaskShape>("circle");
  const [feather, setFeather] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [invert, setInvert] = useState(false);
  const [background, setBackground] = useState<Background>("transparent");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const sourceCanvas = useRef<HTMLCanvasElement | null>(null);
  const previewUrl = useRef("");
  const runId = useRef(0);

  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    },
    [],
  );

  useEffect(() => {
    if (!sourceCanvas.current) return;
    const current = ++runId.current;
    const timer = window.setTimeout(() => {
      const origin = sourceCanvas.current;
      if (!origin) return;
      setBusy(true);
      try {
        const width = origin.width;
        const height = origin.height;
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("The image could not be processed.");

        if (background !== "transparent") {
          context.fillStyle = background;
          context.fillRect(0, 0, width, height);
        }
        context.drawImage(origin, 0, 0);

        const mask = document.createElement("canvas");
        mask.width = width;
        mask.height = height;
        const maskContext = mask.getContext("2d");
        if (!maskContext) throw new Error("The image could not be processed.");
        maskContext.filter = feather > 0 ? `blur(${feather}px)` : "none";

        if (invert) {
          maskContext.fillStyle = "#ffffff";
          maskContext.fillRect(0, 0, width, height);
          maskContext.globalCompositeOperation = "destination-out";
          maskContext.fillStyle = "#000000";
        } else {
          maskContext.fillStyle = "#ffffff";
        }

        drawMaskShape(
          maskContext,
          width,
          height,
          shape,
          zoom / 100,
          offsetX,
          offsetY,
        );
        maskContext.fill();

        context.globalCompositeOperation = "destination-in";
        context.drawImage(mask, 0, 0);
        context.globalCompositeOperation = "source-over";

        void canvasToBlob(canvas, "image/png").then((result) => {
          if (current !== runId.current) return;
          if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
          previewUrl.current = URL.createObjectURL(result);
          setPreview(previewUrl.current);
          setBlob(result);
          setError("");
        });
      } catch (cause) {
        if (current === runId.current) {
          setError(cause instanceof Error ? cause.message : "The mask could not be applied.");
        }
      } finally {
        if (current === runId.current) setBusy(false);
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [background, feather, invert, offsetX, offsetY, shape, source, zoom]);

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const bitmap = await decodeImage(file);
      const canvas = canvasFrom(bitmap, 2000, 2000);
      const width = canvas.width;
      const height = canvas.height;
      bitmap.close();
      sourceCanvas.current = canvas;
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      previewUrl.current = "";
      setPreview("");
      setBlob(null);
      setSource({ name: file.name, size: file.size, width, height });
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
    }
  }

  function reset() {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = "";
    sourceCanvas.current = null;
    setSource(null);
    setPreview("");
    setBlob(null);
    setError("");
  }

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
            <div className="checker relative flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line p-4">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview}
                  alt="Masked image preview"
                  className="max-h-[420px] w-auto max-w-full object-contain"
                />
              ) : (
                <p className="text-sm text-muted">Your mask appears here.</p>
              )}
              {busy ? (
                <span className="absolute bottom-3 right-3 rounded border border-line bg-bg/90 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
                  working
                </span>
              ) : null}
            </div>

            <div className="flex flex-col gap-4">
              <div className="space-y-1.5">
                <label className="label" htmlFor="mask-shape">
                  Shape
                </label>
                <select
                  id="mask-shape"
                  className="field"
                  value={shape}
                  onChange={(event) => setShape(event.target.value as MaskShape)}
                >
                  {MASK_SHAPES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <span className="label">Background</span>
                <Segmented
                  label="Mask background"
                  value={background}
                  onChange={setBackground}
                  options={[
                    { value: "transparent", label: "Clear" },
                    { value: "white", label: "White" },
                    { value: "black", label: "Black" },
                  ]}
                />
              </div>

              <Slider
                label="Zoom"
                value={zoom}
                min={40}
                max={160}
                onChange={setZoom}
                display={`${zoom}%`}
              />
              <Slider
                label="Soft edge"
                value={feather}
                min={0}
                max={40}
                onChange={setFeather}
                display={`${feather} px`}
              />
              <Slider
                label="Horizontal position"
                value={offsetX}
                min={-100}
                max={100}
                onChange={setOffsetX}
                display={`${offsetX}%`}
              />
              <Slider
                label="Vertical position"
                value={offsetY}
                min={-100}
                max={100}
                onChange={setOffsetY}
                display={`${offsetY}%`}
              />

              <Check label="Invert" checked={invert} onChange={setInvert} />

              <Stats
                items={[
                  { label: "size", value: `${source.width}×${source.height}` },
                  { label: "file", value: formatBytes(source.size) },
                  { label: "output", value: blob ? formatBytes(blob.size) : "—" },
                ]}
              />

              <div className="mt-auto space-y-2">
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  disabled={!blob || busy}
                  onClick={() => {
                    if (!blob) return;
                    downloadBlob(blob, `${baseName(source.name)}-masked.png`);
                  }}
                >
                  Download PNG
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
