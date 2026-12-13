"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasFrom, decodeImage } from "@/lib/image/canvas";
import { diffPixels, type DiffStats } from "@/lib/image/diff";
import { downloadBlob, formatBytes } from "@/lib/utils";

type Side = { name: string; size: number; width: number; height: number; url: string };
type DiffMode = "swipe" | "onion" | "difference" | "side";

export default function ImageDiff() {
  const [a, setA] = useState<Side | null>(null);
  const [b, setB] = useState<Side | null>(null);
  const [mode, setMode] = useState<DiffMode>("swipe");
  const [threshold, setThreshold] = useState(10);
  const [split, setSplit] = useState(0.5);
  const [opacity, setOpacity] = useState(0.5);
  const [stats, setStats] = useState<DiffStats | null>(null);
  const [error, setError] = useState("");

  const aCanvas = useRef<HTMLCanvasElement | null>(null);
  const bCanvas = useRef<HTMLCanvasElement | null>(null);
  const preview = useRef<HTMLCanvasElement | null>(null);
  const urls = useRef<string[]>([]);

  useEffect(
    () => () => {
      for (const url of urls.current) URL.revokeObjectURL(url);
    },
    [],
  );

  useEffect(() => {
    const canvas = preview.current;
    if (!canvas) return;
    if (!aCanvas.current || !bCanvas.current) {
      canvas.width = 1;
      canvas.height = 1;
      canvas.getContext("2d")?.clearRect(0, 0, 1, 1);
      setStats(null);
      return;
    }

    const first = aCanvas.current;
    const second = bCanvas.current;
    const width = first.width;
    const height = first.height;
    const scaled = document.createElement("canvas");
    scaled.width = width;
    scaled.height = height;
    const scaledContext = scaled.getContext("2d");
    if (!scaledContext) return;
    scaledContext.drawImage(second, 0, 0, width, height);

    const firstContext = first.getContext("2d", { willReadFrequently: true });
    const scaledGet = scaled.getContext("2d", { willReadFrequently: true });
    if (!firstContext || !scaledGet) return;
    const firstData = firstContext.getImageData(0, 0, width, height);
    const secondData = scaledGet.getImageData(0, 0, width, height);
    const heatmap = document.createElement("canvas");
    heatmap.width = width;
    heatmap.height = height;
    const heatContext = heatmap.getContext("2d");
    if (!heatContext) return;
    const out = heatContext.createImageData(width, height);
    const nextStats = diffPixels(
      firstData.data,
      secondData.data,
      width,
      threshold,
      out.data,
    );
    heatContext.putImageData(out, 0, 0);
    setStats(nextStats);

    const context = canvas.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);

    if (mode === "side") {
      canvas.width = width * 2;
      canvas.height = height;
      context.drawImage(first, 0, 0);
      context.drawImage(scaled, width, 0);
      context.fillStyle = "#a855f7";
      context.fillRect(width - 1, 0, 2, height);
      return;
    }

    canvas.width = width;
    canvas.height = height;

    if (mode === "difference") {
      context.drawImage(heatmap, 0, 0);
      return;
    }

    context.drawImage(first, 0, 0);

    if (mode === "onion") {
      context.globalAlpha = opacity;
      context.drawImage(scaled, 0, 0);
      context.globalAlpha = 1;
      return;
    }

    context.save();
    context.beginPath();
    context.rect(0, 0, width * split, height);
    context.clip();
    context.drawImage(scaled, 0, 0);
    context.restore();
    context.strokeStyle = "#a855f7";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(width * split, 0);
    context.lineTo(width * split, height);
    context.stroke();
  }, [a, b, mode, opacity, split, threshold]);

  async function load(side: "a" | "b", file: File) {
    setError("");
    try {
      const bitmap = await decodeImage(file);
      const canvas = canvasFrom(bitmap, 1600, 1600);
      const width = canvas.width;
      const height = canvas.height;
      bitmap.close();
      const url = URL.createObjectURL(file);
      urls.current.push(url);
      if (side === "a") {
        aCanvas.current = canvas;
        if (a) URL.revokeObjectURL(a.url);
        setA({ name: file.name, size: file.size, width, height, url });
      } else {
        bCanvas.current = canvas;
        if (b) URL.revokeObjectURL(b.url);
        setB({ name: file.name, size: file.size, width, height, url });
      }
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
    }
  }

  function clear(side: "a" | "b") {
    if (side === "a") {
      if (a) URL.revokeObjectURL(a.url);
      aCanvas.current = null;
      setA(null);
    } else {
      if (b) URL.revokeObjectURL(b.url);
      bCanvas.current = null;
      setB(null);
    }
  }

  const share =
    stats && stats.total ? `${((stats.changed / stats.total) * 100).toFixed(3)}%` : "—";
  const box = stats?.box
    ? `${stats.box.width} × ${stats.box.height} at ${stats.box.x}, ${stats.box.y}`
    : "—";

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="label">Image A</span>
            {a ? (
              <button type="button" className="text-xs text-muted hover:text-ink" onClick={() => clear("a")}>
                Clear
              </button>
            ) : null}
          </div>
          {a ? (
            <div className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={a.url}
                alt="First image"
                className="checker max-h-40 w-full rounded-lg border border-line object-contain p-2"
              />
              <p className="truncate text-xs text-muted">
                {a.name} · {a.width}×{a.height} · {formatBytes(a.size)}
              </p>
            </div>
          ) : (
            <DropZone
              accept={IMAGE_ACCEPT}
              onFiles={(files) => {
                if (files[0]) void load("a", files[0]);
              }}
              compact
              title="Drop image A"
              hint="PNG, JPG, WebP"
            />
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="label">Image B</span>
            {b ? (
              <button type="button" className="text-xs text-muted hover:text-ink" onClick={() => clear("b")}>
                Clear
              </button>
            ) : null}
          </div>
          {b ? (
            <div className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={b.url}
                alt="Second image"
                className="checker max-h-40 w-full rounded-lg border border-line object-contain p-2"
              />
              <p className="truncate text-xs text-muted">
                {b.name} · {b.width}×{b.height} · {formatBytes(b.size)}
              </p>
            </div>
          ) : (
            <DropZone
              accept={IMAGE_ACCEPT}
              onFiles={(files) => {
                if (files[0]) void load("b", files[0]);
              }}
              compact
              title="Drop image B"
              hint="PNG, JPG, WebP"
            />
          )}
        </div>
      </div>

      {a && b ? (
        <>
          <div className="mt-5 overflow-hidden rounded-lg border border-line">
            <canvas
              ref={preview}
              className="checker block max-h-[420px] w-full object-contain"
              aria-label="Image comparison preview"
            />
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_240px]">
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="label">View</span>
                <Segmented
                  label="Comparison view"
                  value={mode}
                  onChange={setMode}
                  options={[
                    { value: "swipe", label: "Swipe" },
                    { value: "onion", label: "Overlay" },
                    { value: "difference", label: "Difference" },
                    { value: "side", label: "Side by side" },
                  ]}
                />
              </div>

              <Slider
                label="Sensitivity"
                value={threshold}
                min={0}
                max={100}
                onChange={setThreshold}
                display={String(threshold)}
              />
              {mode === "swipe" ? (
                <Slider
                  label="Position"
                  value={split}
                  min={0}
                  max={1}
                  step={0.01}
                  onChange={setSplit}
                  display={`${Math.round(split * 100)}%`}
                />
              ) : null}
              {mode === "onion" ? (
                <Slider
                  label="Opacity"
                  value={opacity}
                  min={0}
                  max={1}
                  step={0.01}
                  onChange={setOpacity}
                  display={`${Math.round(opacity * 100)}%`}
                />
              ) : null}
            </div>

            <div className="space-y-4">
              <Stats
                items={[
                  { label: "changed", value: stats ? `${stats.changed.toLocaleString()} px` : "—" },
                  { label: "percent", value: share },
                  { label: "difference", value: stats ? String(stats.max) : "—" },
                  { label: "area", value: box },
                ]}
              />
              <button
                type="button"
                className="btn btn-primary w-full"
                disabled={!stats}
                onClick={() => {
                  const canvas = preview.current;
                  if (!canvas) return;
                  canvas.toBlob((blob) => {
                    if (blob) downloadBlob(blob, "image-diff.png");
                  }, "image/png");
                }}
              >
                Download PNG
              </button>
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
