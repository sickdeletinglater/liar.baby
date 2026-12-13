"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Field, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canEncode, canvasFrom, canvasToBlob } from "@/lib/image/canvas";
import { useImageSource } from "@/lib/image/source";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Format = "jpeg" | "webp";

type Result = {
  url: string;
  blob: Blob;
  quality: number;
  width: number;
  height: number;
};

export default function ImageSizeTarget() {
  const { source, bitmap, error, load, clear } = useImageSource();
  const [target, setTarget] = useState(200);
  const [maxWidth, setMaxWidth] = useState(0);
  const [format, setFormat] = useState<Format>("jpeg");
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const resultUrl = useRef("");

  useEffect(
    () => () => {
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    },
    [],
  );

  async function compress() {
    const image = bitmap.current;
    if (!image) return;
    setBusy(true);
    try {
      const limit = Math.max(10, target) * 1024;
      const type = `image/${format}`;
      let width = maxWidth > 0 ? maxWidth : image.width;
      let best: { blob: Blob; quality: number; width: number; height: number } | null = null;

      for (let attempt = 0; attempt < 4; attempt += 1) {
        const canvas = canvasFrom(image, width);
        let low = 0.05;
        let high = 0.95;
        let hit: Blob | null = null;
        let hitQuality = 0.95;

        for (let step = 0; step < 7; step += 1) {
          const quality = (low + high) / 2;
          const blob = await canvasToBlob(canvas, type, quality);
          if (blob.size <= limit) {
            hit = blob;
            hitQuality = quality;
            low = quality;
          } else {
            high = quality;
          }
        }

        if (hit) {
          best = { blob: hit, quality: hitQuality, width: canvas.width, height: canvas.height };
          break;
        }

        const smallest = await canvasToBlob(canvas, type, 0.05);
        const ratio = Math.sqrt(limit / smallest.size) * 0.95;
        if (ratio >= 0.99 || canvas.width <= 120) {
          best = { blob: smallest, quality: 0.05, width: canvas.width, height: canvas.height };
          break;
        }
        width = Math.max(120, Math.round(canvas.width * ratio));
      }

      if (!best) return;
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
      resultUrl.current = URL.createObjectURL(best.blob);
      setResult({ url: resultUrl.current, ...best });
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    resultUrl.current = "";
    setResult(null);
    clear();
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
            {result ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={result.url}
                alt="Compressed preview"
                className="max-h-[420px] w-auto max-w-full object-contain"
              />
            ) : (
              <p className="text-sm text-muted">Compressing…</p>
            )}
          </div>

          <div className="flex flex-col gap-5">
            <Field label="Target size" hint="kilobytes">
              <input
                type="number"
                className="field"
                min={10}
                step={10}
                value={target}
                onChange={(event) => setTarget(Math.max(10, Number(event.target.value)))}
              />
            </Field>

            <Field label="Max width" hint="0 = original">
              <input
                type="number"
                className="field"
                min={0}
                step={100}
                value={maxWidth}
                onChange={(event) => setMaxWidth(Math.max(0, Number(event.target.value)))}
              />
            </Field>

            <Field label="Format">
              <select
                className="field"
                value={format}
                onChange={(event) => setFormat(event.target.value as Format)}
              >
                <option value="jpeg">JPG</option>
                {canEncode("image/webp") ? <option value="webp">WebP</option> : null}
              </select>
            </Field>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void compress()}
              disabled={busy}
            >
              {busy ? "Working…" : "Compress to target"}
            </button>

            <div className="rounded-md border border-line bg-bg p-3">
              <Stats
                items={[
                  { label: "original", value: formatBytes(source.size) },
                  { label: "new", value: result ? formatBytes(result.blob.size) : "—" },
                  { label: "quality", value: result ? `${Math.round(result.quality * 100)}%` : "—" },
                ]}
              />
              <p className="mt-2 font-mono text-[10px] text-muted">
                {result ? `${result.width}×${result.height}` : `${source.width}×${source.height}`}
              </p>
            </div>

            <div className="mt-auto space-y-2">
              <button
                type="button"
                className="btn w-full"
                disabled={!result || busy}
                onClick={() => {
                  if (!result) return;
                  downloadBlob(
                    result.blob,
                    `${baseName(source.name)}-${Math.round(result.blob.size / 1024)}kb.${format === "jpeg" ? "jpg" : "webp"}`,
                  );
                }}
              >
                Download
              </button>
              <button type="button" className="btn w-full" onClick={reset}>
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
