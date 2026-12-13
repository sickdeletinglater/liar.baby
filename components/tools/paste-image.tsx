"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Stats } from "@/components/ui";
import { decodeImage, IMAGE_ACCEPT } from "@/lib/image/canvas";
import { downloadBlob, extensionOf, formatBytes, sanitizeFilename } from "@/lib/utils";

type Source = { file: File; url: string; width: number; height: number };

export default function PasteImage() {
  const [source, setSource] = useState<Source | null>(null);
  const [error, setError] = useState("");
  const sourceUrl = useRef("");

  useEffect(
    () => () => {
      if (sourceUrl.current) URL.revokeObjectURL(sourceUrl.current);
    },
    [],
  );

  async function loadFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("That is not an image. Paste a PNG, JPG, WebP or GIF.");
      return;
    }
    setError("");
    try {
      const bitmap = await decodeImage(file);
      if (sourceUrl.current) URL.revokeObjectURL(sourceUrl.current);
      const url = URL.createObjectURL(file);
      sourceUrl.current = url;
      setSource({ file, url, width: bitmap.width, height: bitmap.height });
      bitmap.close();
    } catch {
      setError("This image could not be read. Try a PNG, JPG, WebP or GIF.");
    }
  }

  async function readClipboard() {
    setError("");
    if (!navigator.clipboard?.read) {
      setError("Clipboard reading is not available. Press Ctrl+V or drop an image instead.");
      return;
    }
    try {
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find((value) => value.startsWith("image/"));
        if (!type) continue;
        const blob = await item.getType(type);
        const extension = type.split("/")[1]?.replace("jpeg", "jpg") ?? "png";
        await loadFile(new File([blob], `pasted-image.${extension}`, { type }));
        return;
      }
      setError("The clipboard does not contain an image.");
    } catch {
      setError("Clipboard access was blocked. Press Ctrl+V or drop an image instead.");
    }
  }

  function download() {
    if (!source) return;
    const fallback = `pasted-image.${extensionOf(source.file.name) || "png"}`;
    downloadBlob(source.file, sanitizeFilename(source.file.name || fallback, fallback));
  }

  function reset() {
    if (sourceUrl.current) URL.revokeObjectURL(sourceUrl.current);
    sourceUrl.current = "";
    setSource(null);
    setError("");
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        onFiles={(files) => {
          const file = files[0];
          if (file) void loadFile(file);
        }}
        compact={Boolean(source)}
        title="Drop an image or paste here"
        hint="PNG, JPG, WebP, GIF"
      />

      {source ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_240px]">
          <div className="checker flex min-h-72 items-center justify-center overflow-hidden rounded-lg border border-line p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={source.url}
              alt="Pasted image preview"
              className="max-h-[420px] max-w-full object-contain"
            />
          </div>
          <div className="space-y-4">
            <div>
              <p className="truncate text-sm text-ink">{source.file.name || "Pasted image"}</p>
              <div className="mt-1">
                <Stats
                  items={[
                    { label: "size", value: `${source.width}×${source.height}` },
                    { label: "file", value: formatBytes(source.file.size) },
                    { label: "type", value: source.file.type || "image" },
                  ]}
                />
              </div>
            </div>
            <button type="button" className="btn btn-primary w-full" onClick={download}>
              Download
            </button>
            <button type="button" className="btn w-full" onClick={() => void readClipboard()}>
              Read clipboard
            </button>
            <button type="button" className="btn w-full" onClick={reset}>
              Clear
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <button type="button" className="btn btn-primary" onClick={() => void readClipboard()}>
            Read clipboard
          </button>
        </div>
      )}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
