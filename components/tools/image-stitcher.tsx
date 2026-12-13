"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import { canvasToBlob, decodeImage, IMAGE_ACCEPT } from "@/lib/image/canvas";
import {
  stitchImages,
  type StitchBackground,
  type StitchFit,
  type StitchImage,
  type StitchMode,
} from "@/lib/image/stitcher";
import { cn, downloadBlob, formatBytes } from "@/lib/utils";

type Output = { url: string; blob: Blob; width: number; height: number };

export default function ImageStitcher() {
  const [images, setImages] = useState<StitchImage[]>([]);
  const [mode, setMode] = useState<StitchMode>("row");
  const [columns, setColumns] = useState(2);
  const [target, setTarget] = useState(800);
  const [gap, setGap] = useState(16);
  const [padding, setPadding] = useState(24);
  const [background, setBackground] = useState<StitchBackground>("transparent");
  const [fit, setFit] = useState<StitchFit>("contain");
  const [output, setOutput] = useState<Output | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const outputUrl = useRef("");
  const itemsRef = useRef<StitchImage[]>([]);
  const runId = useRef(0);

  useEffect(() => {
    itemsRef.current = images;
  }, [images]);

  useEffect(
    () => () => {
      itemsRef.current.forEach((image) => {
        image.bitmap.close();
        URL.revokeObjectURL(image.url);
      });
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    },
    [],
  );

  const clearOutput = useCallback(() => {
    if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    outputUrl.current = "";
    setOutput(null);
  }, []);

  const render = useCallback(async () => {
    const id = ++runId.current;
    if (!images.length) {
      clearOutput();
      setBusy(false);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = stitchImages(images, { mode, columns, target, gap, padding, background, fit });
      if (!result) return;
      const blob = await canvasToBlob(result.canvas, "image/png");
      if (id !== runId.current) return;
      clearOutput();
      const url = URL.createObjectURL(blob);
      outputUrl.current = url;
      setOutput({ url, blob, width: result.width, height: result.height });
    } catch (cause) {
      if (id === runId.current) {
        setError(cause instanceof Error ? cause.message : "The images could not be stitched.");
      }
    } finally {
      if (id === runId.current) setBusy(false);
    }
  }, [images, mode, columns, target, gap, padding, background, fit, clearOutput]);

  useEffect(() => {
    if (!images.length) {
      clearOutput();
      return;
    }
    const timer = window.setTimeout(() => void render(), 160);
    return () => window.clearTimeout(timer);
  }, [images, mode, columns, target, gap, padding, background, fit, render, clearOutput]);

  async function addFiles(files: File[]) {
    setError("");
    const next: StitchImage[] = [];
    for (const file of files) {
      try {
        const bitmap = await decodeImage(file);
        const url = URL.createObjectURL(file);
        next.push({
          id: crypto.randomUUID(),
          name: file.name,
          size: file.size,
          width: bitmap.width,
          height: bitmap.height,
          bitmap,
          url,
        });
      } catch {
        setError("One image could not be read. Try PNG, JPG or WebP.");
      }
    }
    if (next.length) {
      runId.current += 1;
      setImages((current) => [...current, ...next]);
    }
  }

  function remove(id: string) {
    runId.current += 1;
    setImages((current) => {
      const found = current.find((image) => image.id === id);
      if (found) {
        found.bitmap.close();
        URL.revokeObjectURL(found.url);
      }
      return current.filter((image) => image.id !== id);
    });
  }

  function move(id: string, direction: -1 | 1) {
    setImages((current) => {
      const index = current.findIndex((image) => image.id === id);
      const next = index + direction;
      if (index < 0 || next < 0 || next >= current.length) return current;
      const copy = [...current];
      const [item] = copy.splice(index, 1);
      copy.splice(next, 0, item!);
      return copy;
    });
  }

  function reset() {
    runId.current += 1;
    images.forEach((image) => {
      image.bitmap.close();
      URL.revokeObjectURL(image.url);
    });
    clearOutput();
    setImages([]);
    setError("");
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        multiple
        onFiles={(files) => void addFiles(files)}
        compact={Boolean(images.length)}
        title="Drop images or paste here"
        hint="PNG, JPG, WebP"
      />

      {images.length ? (
        <>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_240px]">
            <div
              className={cn(
                "flex min-h-72 items-center justify-center overflow-hidden rounded-lg border border-line p-3",
                background === "transparent" ? "checker" : background === "white" ? "bg-white" : "bg-[#111111]",
              )}
            >
              {output ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={output.url}
                  alt="Stitched image preview"
                  className="max-h-[420px] max-w-full object-contain"
                />
              ) : (
                <p className="text-sm text-muted">{busy ? "Stitching…" : "Your stitch appears here."}</p>
              )}
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <span className="label">Layout</span>
                <Segmented
                  label="Layout"
                  value={mode}
                  onChange={setMode}
                  options={[
                    { value: "row", label: "Row" },
                    { value: "column", label: "Column" },
                    { value: "grid", label: "Grid" },
                  ]}
                />
              </div>

              <Slider
                label={mode === "row" ? "Row height" : mode === "column" ? "Column width" : "Cell width"}
                value={target}
                min={160}
                max={1600}
                step={20}
                onChange={setTarget}
                display={`${target} px`}
              />
              {mode === "grid" ? (
                <Slider
                  label="Columns"
                  value={columns}
                  min={2}
                  max={6}
                  onChange={setColumns}
                  display={`${columns}`}
                />
              ) : null}
              <Slider label="Gap" value={gap} min={0} max={64} onChange={setGap} display={`${gap} px`} />
              <Slider
                label="Padding"
                value={padding}
                min={0}
                max={96}
                onChange={setPadding}
                display={`${padding} px`}
              />
              <div className="space-y-2">
                <span className="label">Background</span>
                <Segmented
                  label="Background"
                  value={background}
                  onChange={setBackground}
                  options={[
                    { value: "transparent", label: "Clear" },
                    { value: "white", label: "White" },
                    { value: "dark", label: "Dark" },
                  ]}
                />
              </div>
              {mode === "grid" ? (
                <div className="space-y-2">
                  <span className="label">Fit</span>
                  <Segmented
                    label="Fit"
                    value={fit}
                    onChange={setFit}
                    options={[
                      { value: "contain", label: "Contain" },
                      { value: "cover", label: "Cover" },
                    ]}
                  />
                </div>
              ) : null}

              <Stats
                items={[
                  { label: "images", value: `${images.length}` },
                  { label: "output", value: output ? `${output.width}×${output.height}` : "—" },
                  { label: "file", value: output ? formatBytes(output.blob.size) : "—" },
                ]}
              />

              <div className="space-y-2">
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  disabled={!output || busy}
                  onClick={() => {
                    if (output) downloadBlob(output.blob, "stitched.png");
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

          <div className="mt-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="label">Image order</span>
              <span className="text-[11px] text-muted">{busy ? "Working…" : "Up / down to reorder"}</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {images.map((image, index) => (
                <div
                  key={image.id}
                  className="flex items-center gap-2 rounded-xl border border-line bg-bg p-2"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.url}
                    alt=""
                    className="h-12 w-12 rounded-lg border border-line object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs text-ink">{image.name}</p>
                    <p className="font-mono text-[10px] text-muted">
                      {image.width}×{image.height} · {formatBytes(image.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost px-1.5 py-1 text-[10px]"
                    aria-label={`Move ${image.name} up`}
                    disabled={index === 0}
                    onClick={() => move(image.id, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost px-1.5 py-1 text-[10px]"
                    aria-label={`Move ${image.name} down`}
                    disabled={index === images.length - 1}
                    onClick={() => move(image.id, 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost px-1.5 py-1 text-[10px]"
                    aria-label={`Remove ${image.name}`}
                    onClick={() => remove(image.id)}
                  >
                    ×
                  </button>
                </div>
              ))}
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
