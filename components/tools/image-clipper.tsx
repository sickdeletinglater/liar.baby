"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Slider, Stats } from "@/components/ui";
import { canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { keptRect, margins, type Margins } from "@/lib/image/clipper";
import { baseName, cn, downloadBlob, formatBytes } from "@/lib/utils";

type Source = {
  name: string;
  size: number;
  width: number;
  height: number;
  canvas: HTMLCanvasElement;
};

export default function ImageClipper() {
  const [source, setSource] = useState<Source | null>(null);
  const [padding, setPadding] = useState(0);
  const [resultUrl, setResultUrl] = useState("");
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultSize, setResultSize] = useState({ width: 0, height: 0 });
  const [trim, setTrim] = useState<Margins | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const outputUrl = useRef("");
  const runId = useRef(0);

  useEffect(
    () => () => {
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    },
    [],
  );

  useEffect(() => {
    if (!source) return;
    const id = ++runId.current;
    const context = source.canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    const image = context.getImageData(0, 0, source.canvas.width, source.canvas.height);
    const kept = keptRect(image.data, source.canvas.width, source.canvas.height);
    if (!kept) {
      if (id === runId.current) {
        if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
        outputUrl.current = "";
        setResultUrl("");
        setResultBlob(null);
        setTrim(null);
        setBusy(false);
        setError("Nothing to trim.");
      }
      return;
    }

    const x = Math.max(0, kept.x - padding);
    const y = Math.max(0, kept.y - padding);
    const width = Math.min(source.canvas.width - x, kept.width + padding * 2);
    const height = Math.min(source.canvas.height - y, kept.height + padding * 2);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const output = canvas.getContext("2d");
    if (!output) return;
    output.drawImage(source.canvas, x, y, width, height, 0, 0, width, height);

    const timer = window.setTimeout(() => {
      void canvasToBlob(canvas, "image/png")
        .then((blob) => {
          if (id !== runId.current) return;
          if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
          outputUrl.current = URL.createObjectURL(blob);
          setResultUrl(outputUrl.current);
          setResultBlob(blob);
          setResultSize({ width, height });
          setTrim(margins(kept, { width: source.canvas.width, height: source.canvas.height }));
          setError("");
        })
        .catch((cause: unknown) => {
          if (id === runId.current) {
            setError(cause instanceof Error ? cause.message : "The image could not be saved.");
          }
        })
        .finally(() => {
          if (id === runId.current) setBusy(false);
        });
    }, 120);

    setBusy(true);
    return () => window.clearTimeout(timer);
  }, [padding, source]);

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const bitmap = await decodeImage(file);
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("The image could not be processed.");
      context.drawImage(bitmap, 0, 0);
      bitmap.close();
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
      outputUrl.current = "";
      setResultUrl("");
      setResultBlob(null);
      setTrim(null);
      setSource({
        name: file.name,
        size: file.size,
        width: canvas.width,
        height: canvas.height,
        canvas,
      });
    } catch {
      setError("This file could not be read as a PNG.");
    }
  }

  function reset() {
    runId.current += 1;
    if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    outputUrl.current = "";
    setSource(null);
    setResultUrl("");
    setResultBlob(null);
    setTrim(null);
    setBusy(false);
    setError("");
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept="image/png,.png"
        onFiles={addFile}
        compact={Boolean(source)}
        title="Drop a PNG or paste here"
        hint="PNG"
      />

      {source ? (
        <>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
            <div className="relative flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line p-4 checker">
              {resultUrl ? (
                <img
                  src={resultUrl}
                  alt="Clipped PNG"
                  className="max-h-[420px] w-auto max-w-full object-contain"
                />
              ) : (
                <p className="text-sm text-muted">The clipped PNG appears here.</p>
              )}
              {busy ? (
                <span className="absolute bottom-3 right-3 rounded border border-line bg-bg/90 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
                  working
                </span>
              ) : null}
            </div>
            <div className="flex flex-col gap-5">
              <Slider
                label="Padding"
                value={padding}
                min={0}
                max={32}
                onChange={setPadding}
                display={`${padding} px`}
              />
              <Stats
                items={[
                  { label: "original", value: `${source.width}×${source.height}` },
                  { label: "file", value: formatBytes(source.size) },
                  {
                    label: "clipped",
                    value: resultBlob ? `${resultSize.width}×${resultSize.height}` : "—",
                  },
                  { label: "trimmed", value: trim ? `${trim.savedPercent}%` : "—" },
                ]}
              />
              {trim ? (
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 rounded-lg border border-line bg-bg p-3 font-mono text-[10px] text-muted">
                  <span>top {trim.top}px</span>
                  <span>right {trim.right}px</span>
                  <span>bottom {trim.bottom}px</span>
                  <span>left {trim.left}px</span>
                </div>
              ) : null}
              <div className={cn("mt-auto space-y-2", busy && "opacity-60")}>
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  disabled={!resultBlob || busy}
                  onClick={() => {
                    if (!resultBlob) return;
                    downloadBlob(resultBlob, `${baseName(source.name)}-clipped.png`);
                  }}
                >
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
