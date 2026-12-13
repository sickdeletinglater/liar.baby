"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import { decodeImage, IMAGE_ACCEPT } from "@/lib/image/canvas";
import {
  TRACER_PRESETS,
  TRACER_SCALES,
  TRACER_STROKES,
  traceImage,
  type TraceSettings,
} from "@/lib/image/tracer";
import { downloadBlob, formatBytes } from "@/lib/utils";

type Source = {
  name: string;
  width: number;
  height: number;
  preview: string;
  pixels: ImageData;
};

type Output = { svg: string; url: string; blob: Blob; paths: number; colors: number };

export default function ImageTracer() {
  const [source, setSource] = useState<Source | null>(null);
  const [output, setOutput] = useState<Output | null>(null);
  const [preset, setPreset] = useState("default");
  const [colors, setColors] = useState(16);
  const [blur, setBlur] = useState(0);
  const [stroke, setStroke] = useState("1");
  const [scale, setScale] = useState("1");
  const [showOriginal, setShowOriginal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const outputUrl = useRef("");
  const sourceUrl = useRef("");

  useEffect(
    () => () => {
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
      if (sourceUrl.current) URL.revokeObjectURL(sourceUrl.current);
    },
    [],
  );

  function clearOutput() {
    if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    outputUrl.current = "";
    setOutput(null);
    setShowOriginal(false);
  }

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    clearOutput();
    try {
      const bitmap = await decodeImage(file);
      const scaleDown = Math.min(1, 1800 / bitmap.width, 1800 / bitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scaleDown));
      canvas.height = Math.max(1, Math.round(bitmap.height * scaleDown));
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("The image could not be processed.");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      bitmap.close();

      if (sourceUrl.current) URL.revokeObjectURL(sourceUrl.current);
      const url = URL.createObjectURL(file);
      sourceUrl.current = url;
      setSource({
        name: file.name,
        width: canvas.width,
        height: canvas.height,
        preview: url,
        pixels,
      });
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
    }
  }

  async function trace() {
    if (!source || busy) return;
    setBusy(true);
    setError("");
    try {
      const settings: TraceSettings = {
        preset,
        colors,
        blur,
        stroke: Number(stroke),
        scale: Number(scale),
      };
      const result = await traceImage(source.pixels, settings);
      const blob = new Blob([result.svg], { type: "image/svg+xml" });
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
      const url = URL.createObjectURL(blob);
      outputUrl.current = url;
      setOutput({ ...result, blob, url });
      setShowOriginal(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The image could not be traced.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    clearOutput();
    setSource(null);
    if (sourceUrl.current) URL.revokeObjectURL(sourceUrl.current);
    sourceUrl.current = "";
    setError("");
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
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_240px]">
            <div className="checker relative flex min-h-72 items-center justify-center overflow-hidden rounded-lg border border-line p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={output && !showOriginal ? output.url : source.preview}
                alt={output ? "Traced SVG preview" : "Original image"}
                className="max-h-[420px] max-w-full object-contain"
              />
              {busy ? (
                <span className="absolute bottom-3 right-3 rounded border border-line bg-bg/90 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
                  tracing
                </span>
              ) : null}
            </div>

            <div className="space-y-4">
              {output ? (
                <Segmented
                  label="Preview image"
                  value={showOriginal ? "original" : "traced"}
                  onChange={(value) => setShowOriginal(value === "original")}
                  options={[
                    { value: "traced", label: "Traced" },
                    { value: "original", label: "Original" },
                  ]}
                />
              ) : null}

              <label className="block space-y-1.5">
                <span className="label">Preset</span>
                <select
                  className="field"
                  value={preset}
                  onChange={(event) => setPreset(event.target.value)}
                >
                  {TRACER_PRESETS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <Slider
                label="Colours"
                value={colors}
                min={2}
                max={64}
                onChange={setColors}
                display={`${colors}`}
              />
              <Slider
                label="Blur"
                value={blur}
                min={0}
                max={8}
                onChange={setBlur}
                display={`${blur}`}
              />
              <div className="space-y-2">
                <span className="label">Stroke</span>
                <Segmented
                  label="Stroke"
                  value={stroke}
                  onChange={setStroke}
                  options={TRACER_STROKES.map((value) => ({
                    value: String(value),
                    label: value === 0 ? "None" : String(value),
                  }))}
                />
              </div>
              <div className="space-y-2">
                <span className="label">Scale</span>
                <Segmented
                  label="Scale"
                  value={scale}
                  onChange={setScale}
                  options={TRACER_SCALES.map((value) => ({
                    value: String(value),
                    label: `${value}×`,
                  }))}
                />
              </div>

              <button
                type="button"
                className="btn btn-primary w-full"
                disabled={busy}
                onClick={() => void trace()}
              >
                {busy ? "Tracing…" : "Trace image"}
              </button>

              <Stats
                items={[
                  { label: "size", value: `${source.width}×${source.height}` },
                  { label: "paths", value: output ? `${output.paths}` : "—" },
                  { label: "colours", value: output ? `${output.colors}` : "—" },
                  { label: "file", value: output ? formatBytes(output.blob.size) : "—" },
                ]}
              />

              <div className="space-y-2">
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  disabled={!output || busy}
                  onClick={() => {
                    if (output) downloadBlob(output.blob, "traced.svg");
                  }}
                >
                  Download SVG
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
