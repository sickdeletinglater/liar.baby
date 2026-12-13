"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { baseName, cn, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; width: number; height: number; url: string };
type Background = "transparent" | "white";

export default function ImageDeskewer() {
  const [source, setSource] = useState<Source | null>(null);
  const [angle, setAngle] = useState(0);
  const [background, setBackground] = useState<Background>("transparent");
  const [resultUrl, setResultUrl] = useState("");
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultSize, setResultSize] = useState({ width: 0, height: 0 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const bitmap = useRef<ImageBitmap | null>(null);
  const inputUrl = useRef("");
  const outputUrl = useRef("");
  const runId = useRef(0);

  useEffect(() => {
    const image = bitmap.current;
    if (!source || !image) return;
    const id = ++runId.current;
    setBusy(true);
    const radians = (angle * Math.PI) / 180;
    const cosine = Math.abs(Math.cos(radians));
    const sine = Math.abs(Math.sin(radians));
    const width = Math.max(1, Math.ceil(image.width * cosine + image.height * sine));
    const height = Math.max(1, Math.ceil(image.width * sine + image.height * cosine));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      setBusy(false);
      return;
    }
    if (background === "white") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
    }
    context.imageSmoothingQuality = "high";
    context.translate(width / 2, height / 2);
    context.rotate(radians);
    context.drawImage(image, -image.width / 2, -image.height / 2);

    const timer = window.setTimeout(() => {
      void canvasToBlob(canvas, "image/png")
        .then((blob) => {
          if (id !== runId.current) return;
          if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
          outputUrl.current = URL.createObjectURL(blob);
          setResultUrl(outputUrl.current);
          setResultBlob(blob);
          setResultSize({ width, height });
          setError("");
        })
        .catch((cause: unknown) => {
          if (id === runId.current) {
            setError(cause instanceof Error ? cause.message : "The image could not be rotated.");
          }
        })
        .finally(() => {
          if (id === runId.current) setBusy(false);
        });
    }, 100);

    return () => window.clearTimeout(timer);
  }, [angle, background, source]);

  useEffect(
    () => () => {
      bitmap.current?.close();
      if (inputUrl.current) URL.revokeObjectURL(inputUrl.current);
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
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
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
      outputUrl.current = "";
      setResultUrl("");
      setResultBlob(null);
      setAngle(0);
      setSource({
        name: file.name,
        size: file.size,
        width: decoded.width,
        height: decoded.height,
        url: inputUrl.current,
      });
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
    }
  }

  function reset() {
    runId.current += 1;
    bitmap.current?.close();
    bitmap.current = null;
    if (inputUrl.current) URL.revokeObjectURL(inputUrl.current);
    if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    inputUrl.current = "";
    outputUrl.current = "";
    setSource(null);
    setResultUrl("");
    setResultBlob(null);
    setAngle(0);
    setBusy(false);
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
            <div className="relative flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line p-4 checker">
              <img
                src={resultUrl || source.url}
                alt={resultUrl ? "Straightened image" : "Original image"}
                className="max-h-[420px] w-auto max-w-full object-contain"
              />
              {busy ? (
                <span className="absolute bottom-3 right-3 rounded border border-line bg-bg/90 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
                  working
                </span>
              ) : null}
            </div>
            <div className="flex flex-col gap-5">
              <Slider
                label="Angle"
                value={angle}
                min={-45}
                max={45}
                step={0.1}
                onChange={setAngle}
                display={`${angle.toFixed(1)}°`}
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
                  ]}
                />
              </div>
              <Stats
                items={[
                  { label: "source", value: `${source.width}×${source.height}` },
                  { label: "file", value: formatBytes(source.size) },
                  {
                    label: "output",
                    value: resultBlob ? `${resultSize.width}×${resultSize.height}` : "—",
                  },
                ]}
              />
              <div className={cn("mt-auto space-y-2", busy && "opacity-60")}>
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  disabled={!resultBlob || busy}
                  onClick={() => {
                    if (!resultBlob) return;
                    downloadBlob(resultBlob, `${baseName(source.name)}-straightened.png`);
                  }}
                >
                  Download PNG
                </button>
                <button
                  type="button"
                  className="btn w-full"
                  onClick={() => setAngle(0)}
                  disabled={busy || angle === 0}
                >
                  Reset angle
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
