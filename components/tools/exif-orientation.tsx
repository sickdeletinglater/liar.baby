"use client";

import { useEffect, useRef, useState } from "react";
import * as exifr from "exifr";
import { DropZone, Field, Note, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canEncode, canvasFrom, canvasToBlob } from "@/lib/image/canvas";
import { useImageSource } from "@/lib/image/source";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

const orientations: Record<number, string> = {
  1: "Normal",
  2: "Flipped horizontally",
  3: "Rotated 180°",
  4: "Flipped vertically",
  5: "Transposed",
  6: "Rotated 90° clockwise",
  7: "Transversed",
  8: "Rotated 270° clockwise",
};

type Format = "jpeg" | "png";

type Result = { url: string; blob: Blob; width: number; height: number };

export default function ExifOrientation() {
  const { source, bitmap, error, setError, load, clear } = useImageSource();
  const [orientation, setOrientation] = useState<number | null>(null);
  const [format, setFormat] = useState<Format>("jpeg");
  const [quality, setQuality] = useState(0.92);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const resultUrl = useRef("");

  useEffect(
    () => () => {
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    },
    [],
  );

  useEffect(() => {
    if (!source) return;
    const timer = window.setTimeout(() => void bake(), 180);
    return () => window.clearTimeout(timer);
  }, [source, format, quality]);

  async function bake() {
    const image = bitmap.current;
    if (!image) return;
    setBusy(true);
    try {
      const canvas = canvasFrom(image);
      const blob = await canvasToBlob(
        canvas,
        `image/${format}`,
        format === "jpeg" ? quality : undefined,
      );
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
      resultUrl.current = URL.createObjectURL(blob);
      setResult({ url: resultUrl.current, blob, width: canvas.width, height: canvas.height });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The photo could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    const tags = await exifr.parse(file, ["Orientation"]).catch(() => null);
    const value = Number((tags as { Orientation?: number } | null)?.Orientation);
    setOrientation(Number.isFinite(value) && value >= 1 && value <= 8 ? value : 1);
    await load(file);
  }

  function reset() {
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    resultUrl.current = "";
    setResult(null);
    setOrientation(null);
    clear();
  }

  const saved = result && source ? source.size - result.blob.size : 0;

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        onFiles={(files) => void addFile(files)}
        compact={Boolean(source)}
        title="Drop a photo or paste here"
        hint="JPEG from a phone or camera"
      />

      {source ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
          <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line bg-panel-2 p-4">
            {result ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={result.url}
                alt="Upright photo"
                className="max-h-[420px] w-auto max-w-full object-contain"
              />
            ) : (
              <p className="text-sm text-muted">Reading the pixels…</p>
            )}
          </div>

          <div className="flex flex-col gap-5">
            <div className="rounded-md border border-line bg-bg p-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                EXIF orientation
              </p>
              <p className="mt-1 text-sm text-ink">
                {orientation ?? 1} · {orientations[orientation ?? 1]}
              </p>
            </div>

            <Field label="Format">
              <select
                className="field"
                value={format}
                onChange={(event) => setFormat(event.target.value as Format)}
              >
                <option value="jpeg">JPG</option>
                {canEncode("image/png") ? <option value="png">PNG</option> : null}
              </select>
            </Field>

            {format === "jpeg" ? (
              <Slider
                label="Quality"
                value={quality}
                min={0.5}
                max={1}
                step={0.02}
                onChange={setQuality}
                display={`${Math.round(quality * 100)}%`}
              />
            ) : null}

            <div className="rounded-md border border-line bg-bg p-3">
              <Stats
                items={[
                  { label: "before", value: formatBytes(source.size) },
                  { label: "after", value: result ? formatBytes(result.blob.size) : "—" },
                  { label: "saved", value: result && saved > 0 ? formatBytes(saved) : "—" },
                ]}
              />
              <p className="mt-2 font-mono text-[10px] text-muted">
                {result ? `${result.width}×${result.height}` : `${source.width}×${source.height}`}
                {busy ? " · working" : ""}
              </p>
            </div>

            <div className="mt-auto space-y-2">
              <button
                type="button"
                className="btn btn-primary w-full"
                disabled={!result || busy}
                onClick={() => {
                  if (!result) return;
                  downloadBlob(
                    result.blob,
                    `${baseName(source.name)}-upright.${format === "jpeg" ? "jpg" : "png"}`,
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

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
