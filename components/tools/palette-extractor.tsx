"use client";

import { useEffect, useRef, useState } from "react";
import { CopyButton, DropZone, Note, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, decodeImage } from "@/lib/image/canvas";
import { extractPalette, readableText } from "@/lib/colour/core";
import { copyText, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; width: number; height: number; url: string };

export default function PaletteExtractor() {
  const [source, setSource] = useState<Source | null>(null);
  const [colors, setColors] = useState<string[]>([]);
  const [count, setCount] = useState(6);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const dataRef = useRef<ImageData | null>(null);
  const urlRef = useRef("");

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!dataRef.current) return;
    setColors(extractPalette(dataRef.current, count));
  }, [count]);

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const bitmap = await decodeImage(file);
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 900 / bitmap.width, 900 / bitmap.height);
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("Canvas is not available in this browser.");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const data = context.getImageData(0, 0, canvas.width, canvas.height);
      dataRef.current = data;
      bitmap.close();

      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(file);
      urlRef.current = url;
      setSource({ name: file.name, size: file.size, width: canvas.width, height: canvas.height, url });
      setColors(extractPalette(data, count));
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
    }
  }

  async function copyColor(color: string) {
    if (await copyText(color)) setCopied(color);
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
          <div className="mt-5 overflow-hidden rounded-xl border border-line bg-bg/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={source.url}
              alt="Image used for the palette"
              className="max-h-72 w-full object-contain"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "file", value: source.name },
                { label: "size", value: `${source.width}×${source.height}` },
                { label: "bytes", value: formatBytes(source.size) },
              ]}
            />
            <CopyButton value={colors.join(", ")} label="Copy all" />
          </div>

          <div className="mt-4">
            <Slider
              label="Colours"
              value={count}
              min={3}
              max={10}
              onChange={setCount}
              display={String(count)}
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                className="overflow-hidden rounded-xl border border-line text-left"
                onClick={() => void copyColor(color)}
                aria-label={`Copy ${color}`}
              >
                <div
                  className="flex min-h-20 items-end p-3"
                  style={{ backgroundColor: color, color: readableText(color) }}
                >
                  <span className="font-mono text-xs">{color}</span>
                </div>
                <div className="bg-bg/60 px-3 py-2 text-[10px] text-muted">
                  {copied === color ? "Copied" : "Copy"}
                </div>
              </button>
            ))}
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
