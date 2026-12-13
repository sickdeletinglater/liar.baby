"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Field, Note, Slider } from "@/components/ui";
import { IMAGE_ACCEPT, canEncode, canvasFrom, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import {
  baseName,
  downloadBlob,
  extensionOf,
  formatBytes,
  sanitizeFilename,
} from "@/lib/utils";

type OutFormat = "original" | "png" | "jpeg" | "webp" | "avif";

type Item = {
  id: string;
  file: File;
  preview: string;
  name: string;
  blob?: Blob;
  ext?: string;
  dims?: string;
  error?: string;
};

const MIME: Record<Exclude<OutFormat, "original">, string> = {
  png: "image/png",
  jpeg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
};

function extensionFor(format: OutFormat, file: File): string {
  if (format === "original") return extensionOf(file.name) || "png";
  return format === "jpeg" ? "jpg" : format;
}

export default function ImageConverter() {
  const [items, setItems] = useState<Item[]>([]);
  const [format, setFormat] = useState<OutFormat>("webp");
  const [quality, setQuality] = useState(0.85);
  const [maxWidth, setMaxWidth] = useState(0);
  const [formats, setFormats] = useState<OutFormat[]>(["original", "png", "jpeg", "webp"]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const itemsRef = useRef<Item[]>([]);
  const firstRender = useRef(true);

  useEffect(() => {
    if (canEncode("image/avif")) setFormats(["original", "png", "jpeg", "webp", "avif"]);
  }, []);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(
    () => () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.preview));
    },
    [],
  );

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setItems((list) =>
      list.map((item) => ({ ...item, blob: undefined, ext: undefined, dims: undefined })),
    );
  }, [format, quality, maxWidth]);

  function addFiles(files: File[]) {
    setError("");
    const next = files.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
      name: baseName(file.name),
    }));
    setItems((list) => [...list, ...next]);
  }

  function patch(id: string, data: Partial<Item>) {
    setItems((list) => list.map((item) => (item.id === id ? { ...item, ...data } : item)));
  }

  function removeItem(id: string) {
    setItems((list) => {
      const target = list.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return list.filter((item) => item.id !== id);
    });
  }

  function clearAll() {
    itemsRef.current.forEach((item) => URL.revokeObjectURL(item.preview));
    setItems([]);
    setError("");
  }

  async function convertAll() {
    if (!items.length) return;
    setBusy(true);
    setError("");
    for (const item of items) {
      try {
        let blob: Blob;
        let dims: string | undefined;
        if (format === "original") {
          blob = item.file;
        } else {
          const bitmap = await decodeImage(item.file);
          const canvas = canvasFrom(bitmap, maxWidth > 0 ? maxWidth : Infinity);
          dims = `${canvas.width}×${canvas.height}`;
          blob = await canvasToBlob(
            canvas,
            MIME[format],
            format === "png" ? undefined : quality,
          );
          bitmap.close();
        }
        patch(item.id, {
          blob,
          ext: extensionFor(format, item.file),
          dims,
          error: undefined,
        });
      } catch (cause) {
        patch(item.id, {
          blob: undefined,
          error: cause instanceof Error ? cause.message : "This file could not be converted.",
        });
      }
    }
    setBusy(false);
  }

  function downloadItem(item: Item) {
    if (!item.blob || !item.ext) return;
    const name = sanitizeFilename(item.name, baseName(item.file.name));
    downloadBlob(item.blob, `${name}.${item.ext}`);
  }

  async function downloadAll() {
    for (const item of items) {
      if (!item.blob) continue;
      downloadItem(item);
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  const ready = items.some((item) => item.blob);

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        multiple
        onFiles={addFiles}
        title="Drop images or paste here"
        hint="PNG, JPG, WebP, GIF, AVIF"
      />

      {items.length > 0 ? (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Output format">
              <select
                className="field"
                value={format}
                onChange={(event) => setFormat(event.target.value as OutFormat)}
              >
                {formats.map((value) => (
                  <option key={value} value={value}>
                    {value === "original" ? "Keep original" : value.toUpperCase()}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="Quality"
              hint={format === "png" || format === "original" ? "100%" : `${Math.round(quality * 100)}%`}
            >
              <input
                type="range"
                className="range mt-3 w-full"
                min={0.1}
                max={1}
                step={0.05}
                value={quality}
                disabled={format === "png" || format === "original"}
                onChange={(event) => setQuality(Number(event.target.value))}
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
            <div className="flex items-end">
              <button type="button" className="btn w-full" onClick={clearAll} disabled={busy}>
                Clear list
              </button>
            </div>
          </div>

          <ul className="mt-5 divide-y divide-line rounded-lg border border-line">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.preview}
                  alt=""
                  className="h-10 w-10 shrink-0 rounded border border-line object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center">
                    <input
                      value={item.name}
                      onChange={(event) => patch(item.id, { name: event.target.value })}
                      aria-label={`Output name for ${item.file.name}`}
                      className="w-full max-w-[16rem] rounded border border-transparent bg-transparent px-1 py-0.5 text-sm text-ink hover:border-line focus:border-accent/50 focus:bg-bg"
                    />
                    <span className="font-mono text-[11px] text-muted">
                      .{item.ext ?? extensionFor(format, item.file)}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-muted">
                    {formatBytes(item.file.size)}
                    {item.dims ? ` · ${item.dims}` : ""}
                    {item.blob ? ` → ${formatBytes(item.blob.size)}` : ""}
                  </p>
                  {item.error ? <p className="mt-1 text-[11px] text-red-300">{item.error}</p> : null}
                </div>
                <button
                  type="button"
                  className="btn px-2 py-1 text-xs"
                  disabled={!item.blob}
                  onClick={() => downloadItem(item)}
                >
                  Download
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${item.file.name}`}
                  className="btn btn-ghost px-2 py-1 text-muted"
                  onClick={() => removeItem(item.id)}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={convertAll} disabled={busy}>
              {busy ? "Converting…" : `Convert ${items.length} ${items.length === 1 ? "file" : "files"}`}
            </button>
            <button type="button" className="btn" onClick={downloadAll} disabled={!ready}>
              Download all
            </button>
          </div>
        </>
      ) : null}

      {error ? <div className="mt-4"><Note>{error}</Note></div> : null}
    </div>
  );
}
