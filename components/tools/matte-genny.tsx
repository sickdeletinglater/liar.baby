"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Field, Note, Segmented, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import {
  averageColour,
  drawMatte,
  heightOf,
  shiftColour,
  type MatteStyle,
} from "@/lib/image/social-matte";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; width: number; height: number };

const styles: { value: MatteStyle; label: string }[] = [
  { value: "blur", label: "Blur" },
  { value: "solid", label: "Solid" },
  { value: "gradient", label: "Gradient" },
];

const ratios = [
  { value: "1:1", label: "1:1" },
  { value: "4:5", label: "4:5" },
  { value: "3:4", label: "3:4" },
  { value: "9:16", label: "9:16" },
  { value: "custom", label: "Custom" },
];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(value)));

function ratioParts(value: string, customW: number, customH: number): [number, number] {
  if (value === "custom") {
    return [clamp(customW, 1, 32), clamp(customH, 1, 32)];
  }
  const [width, height] = value.split(":").map(Number);
  return [width || 1, height || 1];
}

export default function MatteGenerator() {
  const [source, setSource] = useState<Source | null>(null);
  const [style, setStyle] = useState<MatteStyle>("blur");
  const [ratio, setRatio] = useState("4:5");
  const [customW, setCustomW] = useState(4);
  const [customH, setCustomH] = useState(5);
  const [width, setWidth] = useState(1080);
  const [padding, setPadding] = useState(40);
  const [colour, setColour] = useState("#888888");
  const [colour2, setColour2] = useState("#6a6a6a");
  const [angle, setAngle] = useState(135);
  const [error, setError] = useState("");

  const bitmap = useRef<ImageBitmap | null>(null);
  const preview = useRef<HTMLCanvasElement>(null);

  const [ratioW, ratioH] = ratioParts(ratio, customW, customH);
  const outputHeight = source ? heightOf(width, ratioW, ratioH) : 0;

  useEffect(
    () => () => {
      bitmap.current?.close();
      bitmap.current = null;
    },
    [],
  );

  useEffect(() => {
    const image = bitmap.current;
    const canvas = preview.current;
    if (!image || !canvas) return;
    const height = heightOf(width, ratioW, ratioH);
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return;
    drawMatte(context, image, {
      style,
      width,
      ratioW,
      ratioH,
      padding,
      colour,
      colour2,
      angle,
    });
  }, [source, style, ratioW, ratioH, width, padding, colour, colour2, angle]);

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const decoded = await decodeImage(file);
      bitmap.current?.close();
      bitmap.current = decoded;
      const average = averageColour(decoded);
      setColour(average);
      setColour2(shiftColour(average, -30));
      setSource({
        name: file.name,
        size: file.size,
        width: decoded.width,
        height: decoded.height,
      });
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
    }
  }

  function reset() {
    bitmap.current?.close();
    bitmap.current = null;
    setSource(null);
    setError("");
  }

  async function download() {
    const canvas = preview.current;
    if (!canvas) return;
    try {
      const blob = await canvasToBlob(canvas, "image/png");
      downloadBlob(blob, `${baseName(source?.name ?? "image")}-matte-${width}x${outputHeight}.png`);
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
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
            <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line bg-panel-2 p-4">
              <canvas
                ref={preview}
                aria-label="Matte preview"
                className="max-h-[440px] w-auto max-w-full rounded object-contain"
              />
            </div>

            <div className="flex flex-col gap-5">
              <div className="space-y-2">
                <span className="label">Style</span>
                <Segmented
                  label="Matte style"
                  value={style}
                  onChange={setStyle}
                  options={styles}
                />
              </div>

              <div className="space-y-2">
                <span className="label">Ratio</span>
                <Segmented
                  label="Matte ratio"
                  value={ratio}
                  onChange={setRatio}
                  options={ratios}
                  className="w-full flex-wrap"
                />
              </div>

              {ratio === "custom" ? (
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Ratio width">
                    <input
                      type="number"
                      className="field"
                      min={1}
                      max={32}
                      value={customW}
                      onChange={(event) => setCustomW(clamp(Number(event.target.value), 1, 32))}
                    />
                  </Field>
                  <Field label="Ratio height">
                    <input
                      type="number"
                      className="field"
                      min={1}
                      max={32}
                      value={customH}
                      onChange={(event) => setCustomH(clamp(Number(event.target.value), 1, 32))}
                    />
                  </Field>
                </div>
              ) : null}

              <Field label="Output width" hint="px">
                <input
                  type="number"
                  className="field"
                  min={100}
                  max={3000}
                  step={10}
                  value={width}
                  onChange={(event) => setWidth(clamp(Number(event.target.value), 100, 3000))}
                />
              </Field>

              <Slider
                label="Padding"
                value={padding}
                min={0}
                max={200}
                step={10}
                onChange={setPadding}
                display={`${padding} px`}
              />

              {style !== "blur" ? (
                <div className="grid grid-cols-2 gap-3">
                  <Field label={style === "gradient" ? "Start colour" : "Colour"}>
                    <input
                      type="color"
                      className="h-10 w-full cursor-pointer rounded-lg border border-line bg-bg p-1"
                      value={colour}
                      onChange={(event) => setColour(event.target.value)}
                    />
                  </Field>
                  {style === "gradient" ? (
                    <Field label="End colour">
                      <input
                        type="color"
                        className="h-10 w-full cursor-pointer rounded-lg border border-line bg-bg p-1"
                        value={colour2}
                        onChange={(event) => setColour2(event.target.value)}
                      />
                    </Field>
                  ) : null}
                </div>
              ) : null}

              {style === "gradient" ? (
                <Slider
                  label="Angle"
                  value={angle}
                  min={0}
                  max={360}
                  onChange={setAngle}
                  display={`${angle}°`}
                />
              ) : null}

              <Stats
                items={[
                  { label: "output", value: `${width}×${outputHeight}` },
                  { label: "source", value: `${source.width}×${source.height}` },
                  { label: "file", value: formatBytes(source.size) },
                ]}
              />

              <div className="mt-auto space-y-2">
                <button type="button" className="btn btn-primary w-full" onClick={() => void download()}>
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
