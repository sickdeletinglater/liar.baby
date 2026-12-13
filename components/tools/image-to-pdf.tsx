"use client";

import { useEffect, useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";
import { DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import {
  PAPER_SIZES,
  mmToPoints,
  type PaperId,
  savePdf,
} from "@/lib/pdf/core";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Item = {
  id: string;
  file: File;
  name: string;
  size: number;
  width: number;
  height: number;
  url: string;
};

type PaperChoice = PaperId | "match";
type Orientation = "auto" | "portrait" | "landscape";
type Fit = "contain" | "cover";

const PX_TO_POINTS = 72 / 96;

export default function ImagesToPdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [paper, setPaper] = useState<PaperChoice>("a4");
  const [orientation, setOrientation] = useState<Orientation>("auto");
  const [margin, setMargin] = useState(10);
  const [fit, setFit] = useState<Fit>("contain");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const urls = useRef(new Set<string>());

  useEffect(
    () => () => {
      for (const url of urls.current) URL.revokeObjectURL(url);
      urls.current.clear();
    },
    [],
  );

  async function addFiles(files: File[]) {
    setError("");
    const next: Item[] = [];
    for (const file of files) {
      try {
        const bitmap = await decodeImage(file);
        const url = URL.createObjectURL(file);
        urls.current.add(url);
        next.push({
          id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
          file,
          name: file.name,
          size: file.size,
          width: bitmap.width,
          height: bitmap.height,
          url,
        });
        bitmap.close();
      } catch {
        setError("One file could not be read as an image. Try PNG, JPG or WebP.");
      }
    }
    if (next.length) setItems((current) => [...current, ...next]);
  }

  function remove(id: string) {
    setItems((current) => {
      const item = current.find((entry) => entry.id === id);
      if (item) {
        URL.revokeObjectURL(item.url);
        urls.current.delete(item.url);
      }
      return current.filter((entry) => entry.id !== id);
    });
  }

  function move(index: number, direction: -1 | 1) {
    setItems((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function exportPdf() {
    if (!items.length || busy) return;
    setBusy(true);
    setError("");
    try {
      const doc = await PDFDocument.create();
      const marginPt = mmToPoints(margin);
      for (const item of items) {
        const bitmap = await decodeImage(item.file);
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("The PDF could not be made.");
        context.drawImage(bitmap, 0, 0);
        bitmap.close();
        const blob = await canvasToBlob(canvas, "image/png");
        const image = await doc.embedPng(new Uint8Array(await blob.arrayBuffer()));

        let pageWidth: number;
        let pageHeight: number;
        if (paper === "match") {
          pageWidth = item.width * PX_TO_POINTS + marginPt * 2;
          pageHeight = item.height * PX_TO_POINTS + marginPt * 2;
        } else {
          const size = PAPER_SIZES[paper];
          const landscape =
            orientation === "landscape" ||
            (orientation === "auto" && item.width > item.height);
          pageWidth = landscape
            ? Math.max(size.width, size.height)
            : Math.min(size.width, size.height);
          pageHeight = landscape
            ? Math.min(size.width, size.height)
            : Math.max(size.width, size.height);
        }

        const page = doc.addPage([pageWidth, pageHeight]);
        const areaWidth = Math.max(1, pageWidth - marginPt * 2);
        const areaHeight = Math.max(1, pageHeight - marginPt * 2);
        const scale =
          fit === "cover"
            ? Math.max(areaWidth / item.width, areaHeight / item.height)
            : Math.min(areaWidth / item.width, areaHeight / item.height);
        const width = item.width * scale;
        const height = item.height * scale;
        page.drawImage(image, {
          x: marginPt + (areaWidth - width) / 2,
          y: marginPt + (areaHeight - height) / 2,
          width,
          height,
        });
      }
      const blob = await savePdf(doc);
      const name = items.length === 1 ? `${baseName(items[0].name)}.pdf` : "images.pdf";
      downloadBlob(blob, name);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The PDF could not be made.");
    } finally {
      setBusy(false);
    }
  }

  const total = items.reduce((sum, item) => sum + item.size, 0);

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        multiple
        onFiles={addFiles}
        compact={items.length > 0}
        title="Drop images or paste here"
        hint="PNG, JPG, WebP, GIF, AVIF"
      />

      {items.length ? (
        <>
          <div className="mt-5 space-y-2">
            {items.map((item, index) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-xl border border-line bg-bg/60 p-2.5"
              >
                <span className="w-5 shrink-0 text-center font-mono text-[11px] text-muted">
                  {index + 1}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-lg border border-line object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] text-ink">{item.name}</p>
                  <p className="font-mono text-[10px] text-muted">
                    {item.width}×{item.height} · {formatBytes(item.size)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    className="btn btn-ghost h-7 px-2 text-xs"
                    aria-label={`Move ${item.name} up`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost h-7 px-2 text-xs"
                    aria-label={`Move ${item.name} down`}
                    disabled={index === items.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost h-7 px-2 text-xs text-red-300"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => remove(item.id)}
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="label">Page size</span>
              <select
                className="field"
                value={paper}
                onChange={(event) => setPaper(event.target.value as PaperChoice)}
              >
                <option value="match">Fit the image</option>
                {Object.entries(PAPER_SIZES).map(([id, size]) => (
                  <option key={id} value={id}>
                    {size.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <span className="label">Orientation</span>
              <Segmented
                label="Orientation"
                value={orientation}
                onChange={setOrientation}
                options={[
                  { value: "auto", label: "Auto" },
                  { value: "portrait", label: "Portrait" },
                  { value: "landscape", label: "Landscape" },
                ]}
              />
            </div>
            <div className="space-y-2">
              <span className="label">Fit</span>
              <Segmented
                label="Image fit"
                value={fit}
                onChange={setFit}
                options={[
                  { value: "contain", label: "Contain" },
                  { value: "cover", label: "Cover" },
                ]}
              />
            </div>
            <Slider
              label="Margin"
              value={margin}
              min={0}
              max={30}
              onChange={setMargin}
              display={`${margin} mm`}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <Stats
              items={[
                { label: "pages", value: String(items.length) },
                { label: "images", value: formatBytes(total) },
                { label: "paper", value: paper === "match" ? "image" : PAPER_SIZES[paper].label },
              ]}
            />
            <div className="flex gap-2">
              <button
                type="button"
                className="btn"
                disabled={busy}
                onClick={() => {
                  for (const item of items) {
                    URL.revokeObjectURL(item.url);
                    urls.current.delete(item.url);
                  }
                  setItems([]);
                }}
              >
                Clear
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                onClick={() => void exportPdf()}
              >
                {busy ? "Making PDF…" : "Export PDF"}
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
