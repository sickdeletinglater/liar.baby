"use client";

import { useEffect, useRef, useState } from "react";
import { Check, DropZone, Field, Note, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { drawMeme } from "@/lib/social/cards";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

export default function MemeGenny() {
  const [source, setSource] = useState<{ name: string; size: number; width: number; height: number } | null>(null);
  const [top, setTop] = useState("WHEN THE BUILD PASSES");
  const [bottom, setBottom] = useState("ON THE FIRST TRY");
  const [scale, setScale] = useState(100);
  const [uppercase, setUppercase] = useState(true);
  const [error, setError] = useState("");

  const bitmap = useRef<ImageBitmap | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(
    () => () => {
      bitmap.current?.close();
      bitmap.current = null;
    },
    [],
  );

  useEffect(() => {
    const element = canvas.current;
    if (!element || !bitmap.current) return;
    drawMeme(element, {
      image: bitmap.current,
      top,
      bottom,
      scale: scale / 100,
      uppercase,
    });
  }, [top, bottom, scale, uppercase, source]);

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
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
      setError("");
    } catch {
      setError("This image could not be read. Try a PNG or JPG file.");
    }
  }

  async function download() {
    const element = canvas.current;
    if (!element || !source) return;
    try {
      const blob = await canvasToBlob(element, "image/png");
      downloadBlob(blob, `${baseName(source.name) || "meme"}-meme.png`);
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
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_300px]">
            <div className="flex items-center justify-center rounded-lg border border-line bg-panel-2 p-3">
              <canvas
                ref={canvas}
                aria-label="Meme preview"
                className="max-h-[520px] w-auto max-w-full rounded"
              />
            </div>

            <div className="flex flex-col gap-4">
              <Field label="Top text">
                <input
                  type="text"
                  className="field text-sm"
                  value={top}
                  onChange={(event) => setTop(event.target.value)}
                />
              </Field>
              <Field label="Bottom text">
                <input
                  type="text"
                  className="field text-sm"
                  value={bottom}
                  onChange={(event) => setBottom(event.target.value)}
                />
              </Field>
              <Slider
                label="Text size"
                value={scale}
                min={60}
                max={150}
                onChange={setScale}
                display={`${scale}%`}
              />
              <Check label="Uppercase text" checked={uppercase} onChange={setUppercase} />
              <button type="button" className="btn btn-primary" onClick={() => void download()}>
                Download PNG
              </button>
              <Stats
                items={[
                  { label: "image", value: `${source.width} × ${source.height}` },
                  { label: "file", value: formatBytes(source.size) },
                ]}
              />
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
