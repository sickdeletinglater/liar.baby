"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { enhanceArtwork } from "@/lib/image/artwork";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; width: number; height: number; url: string };

export default function ArtworkEnhancer() {
  const [source, setSource] = useState<Source | null>(null);
  const [resultUrl, setResultUrl] = useState("");
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [grain, setGrain] = useState(4);
  const [grainScale, setGrainScale] = useState(1);
  const [detail, setDetail] = useState(35);
  const [smooth, setSmooth] = useState(0);
  const [intelligent, setIntelligent] = useState(true);
  const [showOriginal, setShowOriginal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const bitmap = useRef<ImageBitmap | null>(null);
  const inputUrl = useRef("");
  const outputUrl = useRef("");
  const runId = useRef(0);

  const render = useCallback(async () => {
    const image = bitmap.current;
    if (!image) return;
    const id = ++runId.current;
    setBusy(true);
    await new Promise((resolve) => setTimeout(resolve, 0));
    try {
      const canvas = enhanceArtwork(image, {
        grain,
        grainScale,
        detail,
        smooth,
        intelligent,
      });
      if (!canvas) throw new Error("The image could not be processed.");
      const blob = await canvasToBlob(canvas, "image/png");
      if (id !== runId.current) return;
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
      outputUrl.current = URL.createObjectURL(blob);
      setResultUrl(outputUrl.current);
      setResultBlob(blob);
      setError("");
    } catch (cause) {
      if (id === runId.current) {
        setError(cause instanceof Error ? cause.message : "The image could not be enhanced.");
      }
    } finally {
      if (id === runId.current) setBusy(false);
    }
  }, [detail, grain, grainScale, intelligent, smooth]);

  useEffect(() => {
    if (!source) return;
    const timer = window.setTimeout(() => void render(), 180);
    return () => window.clearTimeout(timer);
  }, [render, source]);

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
      setShowOriginal(false);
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
    setBusy(false);
    setError("");
  }

  const shown = !showOriginal && resultUrl ? resultUrl : source?.url;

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
            <div className="relative flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line bg-panel-2 p-4">
              {shown ? (
                <img
                  src={shown}
                  alt={showOriginal ? "Original artwork" : "Enhanced artwork"}
                  className="max-h-[420px] w-auto max-w-full object-contain"
                />
              ) : (
                <p className="text-sm text-muted">The result appears here.</p>
              )}
              {busy ? (
                <span className="absolute bottom-3 right-3 rounded border border-line bg-bg/90 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
                  working
                </span>
              ) : null}
            </div>

            <div className="flex flex-col gap-5">
              {resultUrl ? (
                <Segmented
                  label="Preview"
                  value={showOriginal ? "original" : "enhanced"}
                  onChange={(value) => setShowOriginal(value === "original")}
                  options={[
                    { value: "enhanced", label: "Enhanced" },
                    { value: "original", label: "Original" },
                  ]}
                />
              ) : null}

              <Slider
                label="Grain"
                value={grain}
                min={0}
                max={20}
                onChange={setGrain}
                display={`${grain}%`}
              />
              <Slider
                label="Grain size"
                value={grainScale}
                min={1}
                max={4}
                onChange={setGrainScale}
                display={`${grainScale}×`}
              />
              <Slider
                label="Detail"
                value={detail}
                min={0}
                max={100}
                onChange={setDetail}
                display={`${detail}%`}
              />
              <Slider
                label="Smooth"
                value={smooth}
                min={0}
                max={100}
                onChange={setSmooth}
                display={`${smooth}%`}
              />
              <Check
                label="Limit grain to busy areas"
                checked={intelligent}
                onChange={setIntelligent}
              />

              <Stats
                items={[
                  { label: "size", value: `${source.width}×${source.height}` },
                  { label: "file", value: formatBytes(source.size) },
                  { label: "output", value: resultBlob ? formatBytes(resultBlob.size) : "—" },
                ]}
              />

              <div className="mt-auto space-y-2">
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  disabled={!resultBlob || busy}
                  onClick={() => {
                    if (!resultBlob) return;
                    downloadBlob(resultBlob, `${baseName(source.name)}-enhanced.png`);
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
