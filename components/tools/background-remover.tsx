"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { cutout, loadRemover, type Remover } from "@/lib/image/background";
import { baseName, cn, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; width: number; height: number; url: string };
type Backdrop = "checker" | "light" | "dark";
type Status = "idle" | "downloading" | "processing" | "done" | "error";

const MAX_EDGE = 3000;

export default function BackgroundRemover() {
  const [source, setSource] = useState<Source | null>(null);
  const [outputUrl, setOutputUrl] = useState("");
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [subject, setSubject] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [showOriginal, setShowOriginal] = useState(false);
  const [backdrop, setBackdrop] = useState<Backdrop>("checker");
  const [error, setError] = useState("");

  const sourceCanvas = useRef<HTMLCanvasElement | null>(null);
  const sourceUrl = useRef("");
  const outputObjectUrl = useRef("");
  const remover = useRef<Remover | null>(null);

  const busy = status === "downloading" || status === "processing";

  useEffect(
    () => () => {
      if (sourceUrl.current) URL.revokeObjectURL(sourceUrl.current);
      if (outputObjectUrl.current) URL.revokeObjectURL(outputObjectUrl.current);
      remover.current?.dispose();
      remover.current = null;
    },
    [],
  );

  const clearOutput = useCallback(() => {
    if (outputObjectUrl.current) URL.revokeObjectURL(outputObjectUrl.current);
    outputObjectUrl.current = "";
    setOutputUrl("");
    setOutputBlob(null);
    setSubject(0);
    setShowOriginal(false);
  }, []);

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    clearOutput();
    setStatus("idle");
    try {
      const bitmap = await decodeImage(file);
      const scale = Math.min(1, MAX_EDGE / bitmap.width, MAX_EDGE / bitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is not available in this browser.");
      context.imageSmoothingQuality = "high";
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();

      if (sourceUrl.current) URL.revokeObjectURL(sourceUrl.current);
      const url = URL.createObjectURL(file);
      sourceUrl.current = url;
      sourceCanvas.current = canvas;
      setSource({
        name: file.name,
        size: file.size,
        width: canvas.width,
        height: canvas.height,
        url,
      });
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
      setStatus("error");
    }
  }

  async function run() {
    if (!sourceCanvas.current || busy) return;
    setError("");
    try {
      let engine = remover.current;
      if (!engine) {
        setStatus("downloading");
        setProgress(0);
        engine = await loadRemover(({ percent }) => setProgress(percent));
        remover.current = engine;
      }

      setStatus("processing");
      const result = await cutout(sourceCanvas.current, engine);
      const blob = await canvasToBlob(result.canvas, "image/png");
      clearOutput();
      const url = URL.createObjectURL(blob);
      outputObjectUrl.current = url;
      setOutputUrl(url);
      setOutputBlob(blob);
      setSubject(result.subject);
      setStatus("done");
    } catch (cause) {
      setStatus("error");
      setError(
        cause instanceof Error ? cause.message : "The background could not be removed.",
      );
    }
  }

  function reset() {
    clearOutput();
    sourceCanvas.current = null;
    if (sourceUrl.current) URL.revokeObjectURL(sourceUrl.current);
    sourceUrl.current = "";
    setSource(null);
    setStatus("idle");
    setProgress(0);
    setError("");
  }

  const percent = Math.round(subject * 100);
  const runLabel =
    status === "downloading"
      ? `Preparing… ${progress}%`
      : status === "processing"
        ? "Removing background…"
        : "Remove background";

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
            <div
              className={cn(
                "relative flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line p-4",
                backdrop === "checker"
                  ? "checker"
                  : backdrop === "light"
                    ? "bg-[#f2f3ef]"
                    : "bg-[#101216]",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={!showOriginal && outputUrl ? outputUrl : source.url}
                alt={outputUrl ? "Image with the background removed" : "Original image"}
                className="max-h-[420px] w-auto max-w-full object-contain"
              />
              {busy ? (
                <div className="absolute inset-x-4 bottom-4 rounded-xl border border-line bg-bg/95 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-accent">
                      {status === "downloading" ? "Preparing" : "Working"}
                    </span>
                    <span className="font-mono text-[10px] text-muted">
                      {status === "downloading" ? `${progress}%` : "local"}
                    </span>
                  </div>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
                    <div
                      className="h-full rounded-full bg-accent transition-[width]"
                      style={{
                        width:
                          status === "downloading"
                            ? `${Math.max(2, progress)}%`
                            : "100%",
                      }}
                    />
                  </div>
                </div>
              ) : null}
              {!outputUrl && !busy ? (
                <span className="absolute bottom-3 right-3 rounded border border-line bg-bg/90 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-muted">
                  original
                </span>
              ) : null}
            </div>

            <div className="flex flex-col gap-5">
              {outputUrl ? (
                <Segmented
                  label="Preview image"
                  value={showOriginal ? "original" : "cutout"}
                  onChange={(value) => setShowOriginal(value === "original")}
                  options={[
                    { value: "cutout", label: "Cutout" },
                    { value: "original", label: "Original" },
                  ]}
                />
              ) : null}

              <button
                type="button"
                className="btn btn-primary w-full"
                disabled={busy}
                onClick={() => void run()}
              >
                {runLabel}
              </button>

              <div className="space-y-2">
                <span className="label">Background</span>
                <Segmented
                  label="Background"
                  value={backdrop}
                  onChange={setBackdrop}
                  options={[
                    { value: "checker", label: "Checker" },
                    { value: "light", label: "Light" },
                    { value: "dark", label: "Dark" },
                  ]}
                />
              </div>

              <Stats
                items={[
                  { label: "size", value: `${source.width}×${source.height}` },
                  { label: "file", value: formatBytes(source.size) },
                  { label: "subject", value: outputUrl ? `${percent}%` : "—" },
                ]}
              />

              <div className="mt-auto space-y-2">
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  disabled={!outputBlob || busy}
                  onClick={() => {
                    if (!outputBlob) return;
                    downloadBlob(outputBlob, `${baseName(source.name)}-transparent.png`);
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
