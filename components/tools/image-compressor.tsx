"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DropZone, Field, Note, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canEncode, canvasFrom, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { baseName, cn, downloadBlob, formatBytes } from "@/lib/utils";

type Format = "webp" | "jpeg" | "png";

type Image = {
  name: string;
  size: number;
  width: number;
  height: number;
  url: string;
};

type Result = { blob: Blob; url: string; width: number; height: number };

export default function ImageCompressor() {
  const [image, setImage] = useState<Image | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [quality, setQuality] = useState(0.75);
  const [maxWidth, setMaxWidth] = useState(1600);
  const [format, setFormat] = useState<Format>("webp");
  const [formats, setFormats] = useState<Format[]>(["webp", "jpeg", "png"]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const bitmap = useRef<ImageBitmap | null>(null);
  const inputUrl = useRef("");
  const resultUrl = useRef("");
  const runId = useRef(0);

  useEffect(() => {
    const list: Format[] = ["webp", "jpeg", "png"].filter((value) =>
      canEncode(`image/${value}`),
    ) as Format[];
    setFormats(list);
    setFormat(list[0] ?? "jpeg");
  }, []);

  const compress = useCallback(async () => {
    const source = bitmap.current;
    if (!source) return;
    const id = ++runId.current;
    setBusy(true);
    try {
      const canvas = canvasFrom(source, maxWidth > 0 ? maxWidth : Infinity);
      const blob = await canvasToBlob(
        canvas,
        `image/${format}`,
        format === "png" ? undefined : quality,
      );
      if (id !== runId.current) return;
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
      resultUrl.current = URL.createObjectURL(blob);
      setResult({
        blob,
        url: resultUrl.current,
        width: canvas.width,
        height: canvas.height,
      });
      setError("");
    } catch (cause) {
      if (id === runId.current) {
        setError(cause instanceof Error ? cause.message : "The image could not be compressed.");
      }
    } finally {
      if (id === runId.current) setBusy(false);
    }
  }, [format, maxWidth, quality]);

  useEffect(() => {
    if (!bitmap.current) return;
    const timer = window.setTimeout(() => void compress(), 220);
    return () => window.clearTimeout(timer);
  }, [compress]);

  useEffect(
    () => () => {
      bitmap.current?.close();
      if (inputUrl.current) URL.revokeObjectURL(inputUrl.current);
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    },
    [],
  );

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const decoded = await decodeImage(file);
      bitmap.current?.close();
      bitmap.current = decoded;
      if (inputUrl.current) URL.revokeObjectURL(inputUrl.current);
      inputUrl.current = URL.createObjectURL(file);
      setImage({
        name: file.name,
        size: file.size,
        width: decoded.width,
        height: decoded.height,
        url: inputUrl.current,
      });
      await compress();
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
    }
  }

  function reset() {
    bitmap.current?.close();
    bitmap.current = null;
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    resultUrl.current = "";
    setImage(null);
    setResult(null);
    setError("");
  }

  function download() {
    if (!result || !image) return;
    const ext = format === "jpeg" ? "jpg" : format;
    downloadBlob(result.blob, `${baseName(image.name)}-compressed.${ext}`);
  }

  const saved = result && image ? Math.round((1 - result.blob.size / image.size) * 100) : 0;

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        onFiles={addFile}
        compact={Boolean(image)}
        title="Drop an image or paste here"
        hint="PNG, JPG, WebP"
      />

      {image ? (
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
            <Field label="Format">
              <select
                className="field"
                value={format}
                onChange={(event) => setFormat(event.target.value as Format)}
              >
                {formats.map((value) => (
                  <option key={value} value={value}>
                    {value === "jpeg" ? "JPG" : value.toUpperCase()}
                  </option>
                ))}
              </select>
            </Field>
            <Slider
              label="Quality"
              value={quality}
              min={0.1}
              max={1}
              step={0.05}
              onChange={setQuality}
              display={format === "png" ? "100%" : `${Math.round(quality * 100)}%`}
            />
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

            <div className="rounded-md border border-line bg-bg p-3">
              <Stats
                items={[
                  { label: "original", value: formatBytes(image.size) },
                  { label: "new", value: result ? formatBytes(result.blob.size) : "—" },
                  { label: "saved", value: result ? `${saved}%` : "—" },
                ]}
              />
              <p className="mt-2 font-mono text-[10px] text-muted">
                {image.width}×{image.height}
                {result ? ` → ${result.width}×${result.height}` : ""}
                {busy ? " · working" : ""}
              </p>
            </div>

            <div className={cn("mt-auto space-y-2", busy && "opacity-60")}>
              <button
                type="button"
                className="btn btn-primary w-full"
                onClick={download}
                disabled={!result || busy}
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

      {error ? <div className="mt-4"><Note>{error}</Note></div> : null}
    </div>
  );
}
