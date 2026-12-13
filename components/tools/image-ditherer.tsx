"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasFrom, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import {
  DITHER_ALGORITHMS,
  dither,
  type DitherAlgorithm,
} from "@/lib/image/dither";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; width: number; height: number };

export default function ImageDitherer() {
  const [source, setSource] = useState<Source | null>(null);
  const [preview, setPreview] = useState("");
  const [blob, setBlob] = useState<Blob | null>(null);
  const [algorithm, setAlgorithm] = useState<DitherAlgorithm>("floyd-steinberg");
  const [colour, setColour] = useState(false);
  const [levels, setLevels] = useState(2);
  const [scale, setScale] = useState(1);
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
        const canvas = document.createElement("canvas");
        canvas.width = origin.width;
        canvas.height = origin.height;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) throw new Error("The image could not be processed.");
        context.drawImage(origin, 0, 0);
        const image = context.getImageData(0, 0, canvas.width, canvas.height);
        dither(image.data, canvas.width, canvas.height, {
          algorithm,
          colour,
          levels,
          scale,
        });
        context.putImageData(image, 0, 0);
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
          setError(cause instanceof Error ? cause.message : "The image could not be dithered.");
        }
      } finally {
        if (current === runId.current) setBusy(false);
      }
    }, 100);
    return () => window.clearTimeout(timer);
  }, [algorithm, colour, levels, scale, source]);

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const bitmap = await decodeImage(file);
      const canvas = canvasFrom(bitmap, 1800, 1800);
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
            <div className="relative flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line bg-panel-2 p-4">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview}
                  alt="Dithered image preview"
                  className="max-h-[420px] w-auto max-w-full object-contain"
                />
              ) : (
                <p className="text-sm text-muted">Your dither appears here.</p>
              )}
              {busy ? (
                <span className="absolute bottom-3 right-3 rounded border border-line bg-bg/90 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
                  working
                </span>
              ) : null}
            </div>

            <div className="flex flex-col gap-5">
              <div className="space-y-1.5">
                <label className="label" htmlFor="dither-algorithm">
                  Pattern
                </label>
                <select
                  id="dither-algorithm"
                  className="field"
                  value={algorithm}
                  onChange={(event) => setAlgorithm(event.target.value as DitherAlgorithm)}
                >
                  {DITHER_ALGORITHMS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <span className="label">Mode</span>
                <Segmented
                  label="Dither mode"
                  value={colour ? "colour" : "mono"}
                  onChange={(value) => setColour(value === "colour")}
                  options={[
                    { value: "mono", label: "Black and white" },
                    { value: "colour", label: "Colour" },
                  ]}
                />
              </div>

              <Slider
                label="Tones"
                value={levels}
                min={2}
                max={8}
                onChange={setLevels}
                display={String(levels)}
              />
              <Slider
                label="Size"
                value={scale}
                min={1}
                max={8}
                onChange={setScale}
                display={`${scale} px`}
              />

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
                    downloadBlob(blob, `${baseName(source.name)}-dither.png`);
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
