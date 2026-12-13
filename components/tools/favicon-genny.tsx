"use client";

import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import { CopyButton, DropZone, Note, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT } from "@/lib/image/canvas";
import { buildIco, dataUrlToBytes } from "@/lib/image/ico";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

const SIZES = [16, 32, 48, 64, 128, 180, 192, 512];
const ICO_SIZES = [16, 32, 48, 64];
const SNIPPET = `<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png">
<link rel="icon" type="image/png" sizes="512x512" href="/favicon-512x512.png">`;

type Source = {
  name: string;
  size: number;
  width: number;
  height: number;
  url: string;
  image: HTMLImageElement;
};

type Icon = { size: number; dataUrl: string };

function fileName(size: number) {
  return `favicon-${size}x${size}.png`;
}

function role(size: number) {
  if (size === 180) return "Apple Touch";
  if (size === 192) return "Android";
  if (size === 512) return "PWA";
  if (ICO_SIZES.includes(size)) return "ICO";
  return "";
}

export default function FaviconGenerator() {
  const [source, setSource] = useState<Source | null>(null);
  const [zoom, setZoom] = useState(100);
  const [icons, setIcons] = useState<Icon[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const inputUrl = useRef("");
  const runId = useRef(0);

  useEffect(
    () => () => {
      if (inputUrl.current) URL.revokeObjectURL(inputUrl.current);
    },
    [],
  );

  useEffect(() => {
    if (!source) {
      setIcons([]);
      return;
    }
    const id = ++runId.current;
    const full = Math.min(source.width, source.height);
    const side = Math.min(full, Math.max(16, Math.round((full * zoom) / 100)));
    const x = Math.round((source.width - side) / 2);
    const y = Math.round((source.height - side) / 2);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return;
    const next = SIZES.map((size) => {
      canvas.width = size;
      canvas.height = size;
      context.clearRect(0, 0, size, size);
      context.imageSmoothingQuality = "high";
      context.drawImage(source.image, x, y, side, side, 0, 0, size, size);
      return { size, dataUrl: canvas.toDataURL("image/png") };
    });
    if (id === runId.current) setIcons(next);
  }, [source, zoom]);

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.src = url;
      await image.decode();
      if (!image.naturalWidth || !image.naturalHeight) {
        URL.revokeObjectURL(url);
        throw new Error("empty");
      }
      if (inputUrl.current) URL.revokeObjectURL(inputUrl.current);
      inputUrl.current = url;
      setSource({
        name: file.name,
        size: file.size,
        width: image.naturalWidth,
        height: image.naturalHeight,
        url,
        image,
      });
      setZoom(100);
    } catch {
      setError("Image could not be read. Try a PNG, JPG, WebP or SVG file.");
    }
  }

  function reset() {
    if (inputUrl.current) URL.revokeObjectURL(inputUrl.current);
    inputUrl.current = "";
    setSource(null);
    setIcons([]);
    setError("");
  }

  function downloadPng(icon: Icon) {
    downloadBlob(
      new Blob([dataUrlToBytes(icon.dataUrl)], { type: "image/png" }),
      fileName(icon.size),
    );
  }

  function downloadIco() {
    const frames = icons
      .filter((icon) => ICO_SIZES.includes(icon.size))
      .map((icon) => ({ size: icon.size, data: dataUrlToBytes(icon.dataUrl) }));
    if (!frames.length) return;
    downloadBlob(new Blob([buildIco(frames)], { type: "image/x-icon" }), "favicon.ico");
  }

  async function downloadZip() {
    if (!source || !icons.length) return;
    setBusy(true);
    try {
      const zip = new JSZip();
      for (const icon of icons) {
        zip.file(fileName(icon.size), dataUrlToBytes(icon.dataUrl));
      }
      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(blob, `${baseName(source.name)}-favicons.zip`);
    } finally {
      setBusy(false);
    }
  }

  const large = icons.find((icon) => icon.size === 512);

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={`${IMAGE_ACCEPT},image/svg+xml`}
        onFiles={addFile}
        compact={Boolean(source)}
        title="Drop an image or paste here"
        hint="PNG, JPG, WebP, SVG"
      />

      {source ? (
        <>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
            <div className="flex min-h-80 items-center justify-center rounded-lg border border-line p-6 checker">
              {large ? (
                <img
                  src={large.dataUrl}
                  alt="Favicon preview"
                  className="h-40 w-40 rounded-2xl object-contain shadow-2xl"
                />
              ) : null}
            </div>
            <div className="flex flex-col gap-5">
              <Slider
                label="Crop size"
                value={zoom}
                min={20}
                max={100}
                onChange={setZoom}
                display={`${zoom}%`}
              />
              <Stats
                items={[
                  { label: "source", value: `${source.width}×${source.height}` },
                  { label: "file", value: formatBytes(source.size) },
                  { label: "sizes", value: `${icons.length}` },
                ]}
              />
              <div className="space-y-2">
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  disabled={!icons.length}
                  onClick={downloadIco}
                >
                  Download ICO
                </button>
                <button
                  type="button"
                  className="btn w-full"
                  disabled={!icons.length || busy}
                  onClick={() => void downloadZip()}
                >
                  {busy ? "Preparing…" : "Download ZIP"}
                </button>
                <button type="button" className="btn w-full" onClick={reset}>
                  Start over
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {icons.map((icon) => (
              <div
                key={icon.size}
                className="flex items-center gap-3 rounded-lg border border-line bg-bg p-2"
              >
                <img
                  src={icon.dataUrl}
                  alt=""
                  className="h-9 w-9 shrink-0 rounded border border-line object-contain"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[11px] text-ink">
                    {icon.size} × {icon.size}
                  </p>
                  <p className="text-[10px] text-muted">{role(icon.size) || "PNG"}</p>
                </div>
                <button
                  type="button"
                  className="btn px-2 py-1 text-xs"
                  onClick={() => downloadPng(icon)}
                >
                  PNG
                </button>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-lg border border-line bg-bg p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="label">HTML snippet</span>
              <CopyButton value={SNIPPET} label="Copy snippet" />
            </div>
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all font-mono text-[11px] leading-relaxed text-muted">
              {SNIPPET}
            </pre>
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
