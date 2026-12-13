"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Field, Note, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { cropRect, fileName, platforms } from "@/lib/image/social-crop";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; width: number; height: number };

export default function SocialCropper() {
  const [source, setSource] = useState<Source | null>(null);
  const [platformId, setPlatformId] = useState("instagram");
  const [ratioIndex, setRatioIndex] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [centreX, setCentreX] = useState(50);
  const [centreY, setCentreY] = useState(50);
  const [error, setError] = useState("");

  const bitmap = useRef<ImageBitmap | null>(null);
  const preview = useRef<HTMLCanvasElement>(null);

  const platform = platforms.find((item) => item.id === platformId) ?? platforms[0]!;
  const ratio = platform.ratios[Math.min(ratioIndex, platform.ratios.length - 1)] ?? platform.ratios[0]!;
  const aspect = ratio.width / ratio.height;

  useEffect(
    () => () => {
      bitmap.current?.close();
      bitmap.current = null;
    },
    [],
  );

  useEffect(() => {
    const image = bitmap.current;
    const canvas = preview.current;
    if (!image || !canvas || !source) return;
    const rect = cropRect(
      aspect,
      { width: source.width, height: source.height },
      { x: (centreX / 100) * source.width, y: (centreY / 100) * source.height },
      zoom / 100,
    );
    if (!rect.width || !rect.height) return;
    canvas.width = rect.width;
    canvas.height = rect.height;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.imageSmoothingQuality = "high";
    context.drawImage(
      image,
      rect.x,
      rect.y,
      rect.width,
      rect.height,
      0,
      0,
      rect.width,
      rect.height,
    );
  }, [source, aspect, zoom, centreX, centreY]);

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const decoded = await decodeImage(file);
      bitmap.current?.close();
      bitmap.current = decoded;
      setSource({
        name: file.name,
        size: file.size,
        width: decoded.width,
        height: decoded.height,
      });
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
    }
  }

  function reset() {
    bitmap.current?.close();
    bitmap.current = null;
    setSource(null);
    setError("");
  }

  async function download() {
    const canvas = preview.current;
    if (!canvas || !source) return;
    try {
      const blob = await canvasToBlob(canvas, "image/png");
      downloadBlob(blob, fileName(baseName(source.name), platform, ratio));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The image could not be saved.");
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        onFiles={(files) => void addFile(files)}
        compact={Boolean(source)}
        title="Drop an image or paste here"
        hint="PNG, JPG, WebP"
      />

      {source ? (
        <>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
            <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line bg-panel-2 p-4">
              <canvas
                ref={preview}
                aria-label="Cropped image preview"
                className="max-h-[440px] w-auto max-w-full rounded object-contain"
              />
            </div>

            <div className="flex flex-col gap-5">
              <Field label="Platform">
                <select
                  className="field"
                  value={platformId}
                  onChange={(event) => {
                    setPlatformId(event.target.value);
                    setRatioIndex(0);
                  }}
                >
                  {platforms.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Size">
                <select
                  className="field"
                  value={ratioIndex}
                  onChange={(event) => setRatioIndex(Number(event.target.value))}
                >
                  {platform.ratios.map((item, index) => (
                    <option key={`${item.name}-${item.width}-${item.height}`} value={index}>
                      {item.label} · {item.width}:{item.height}
                    </option>
                  ))}
                </select>
              </Field>

              <Slider
                label="Crop size"
                value={zoom}
                min={5}
                max={100}
                onChange={setZoom}
                display={`${zoom}%`}
              />
              <Slider
                label="Horizontal position"
                value={centreX}
                min={0}
                max={100}
                onChange={setCentreX}
                display={`${centreX}%`}
              />
              <Slider
                label="Vertical position"
                value={centreY}
                min={0}
                max={100}
                onChange={setCentreY}
                display={`${centreY}%`}
              />

              <Stats
                items={[
                  {
                    label: "size",
                    value: `${cropRect(
                      aspect,
                      { width: source.width, height: source.height },
                      { x: (centreX / 100) * source.width, y: (centreY / 100) * source.height },
                      zoom / 100,
                    ).width}×${cropRect(
                      aspect,
                      { width: source.width, height: source.height },
                      { x: (centreX / 100) * source.width, y: (centreY / 100) * source.height },
                      zoom / 100,
                    ).height}`,
                  },
                  { label: "source", value: `${source.width}×${source.height}` },
                  { label: "file", value: formatBytes(source.size) },
                ]}
              />

              <div className="mt-auto space-y-2">
                <button type="button" className="btn btn-primary w-full" onClick={() => void download()}>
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
