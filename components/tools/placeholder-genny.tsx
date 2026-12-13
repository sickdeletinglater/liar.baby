"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, Field, Segmented, Stats } from "@/components/ui";
import { canvasToBlob } from "@/lib/image/canvas";
import {
  aspect,
  drawPlaceholder,
  MAX_PLACEHOLDER,
  placeholderName,
  placeholderSvg,
  PLACEHOLDER_PRESETS,
  type PlaceholderFormat,
  type PlaceholderSpec,
} from "@/lib/image/placeholder";
import { downloadBlob } from "@/lib/utils";

export default function PlaceholderGenerator() {
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(630);
  const [background, setBackground] = useState("#a855f7");
  const [foreground, setForeground] = useState("#ffffff");
  const [text, setText] = useState("");
  const [format, setFormat] = useState<PlaceholderFormat>("png");
  const canvas = useRef<HTMLCanvasElement>(null);

  const spec: PlaceholderSpec = { width, height, background, foreground, text };
  const svg = useMemo(() => placeholderSvg(spec), [spec]);
  const svgPreview = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  useEffect(() => {
    if (canvas.current) drawPlaceholder(canvas.current, spec);
  }, [spec, format]);

  function setSize(value: number, setter: (value: number) => void) {
    setter(Math.max(1, Math.min(MAX_PLACEHOLDER, Math.round(value) || 1)));
  }

  async function download() {
    if (format === "svg") {
      downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${placeholderName(spec)}.svg`);
      return;
    }
    if (!canvas.current) return;
    const blob = await canvasToBlob(canvas.current, "image/png");
    downloadBlob(blob, `${placeholderName(spec)}.png`);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="checker flex min-h-64 items-center justify-center overflow-hidden rounded-lg border border-line p-3">
        {format === "png" ? (
          <canvas
            ref={canvas}
            aria-label="Placeholder preview"
            className="max-h-[360px] max-w-full object-contain"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={svgPreview}
            alt="Placeholder preview"
            className="max-h-[360px] max-w-full object-contain"
          />
        )}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Width">
          <input
            type="number"
            className="field"
            min={1}
            max={MAX_PLACEHOLDER}
            value={width}
            onChange={(event) => setSize(Number(event.target.value), setWidth)}
          />
        </Field>
        <Field label="Height">
          <input
            type="number"
            className="field"
            min={1}
            max={MAX_PLACEHOLDER}
            value={height}
            onChange={(event) => setSize(Number(event.target.value), setHeight)}
          />
        </Field>
        <Field label="Background">
          <input
            type="color"
            className="h-9 w-full cursor-pointer rounded-lg border border-line bg-bg p-1"
            value={background}
            onChange={(event) => setBackground(event.target.value)}
          />
        </Field>
        <Field label="Text colour">
          <input
            type="color"
            className="h-9 w-full cursor-pointer rounded-lg border border-line bg-bg p-1"
            value={foreground}
            onChange={(event) => setForeground(event.target.value)}
          />
        </Field>
        <Field label="Label" className="sm:col-span-2">
          <input
            type="text"
            className="field"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={`${width} × ${height}`}
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {PLACEHOLDER_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="btn px-2 py-1 text-xs"
            onClick={() => {
              setWidth(preset.width);
              setHeight(preset.height);
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Format"
          value={format}
          onChange={setFormat}
          options={[
            { value: "png", label: "PNG" },
            { value: "svg", label: "SVG" },
          ]}
        />
        <Stats
          items={[
            { label: "size", value: `${width}×${height}` },
            { label: "ratio", value: aspect(width, height) },
          ]}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={() => void download()}>
          Download {format.toUpperCase()}
        </button>
        <CopyButton value={svg} label="Copy SVG" />
      </div>

    </div>
  );
}
