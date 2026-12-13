"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  DropZone,
  Field,
  Note,
  Segmented,
  Slider,
  Stats,
} from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import {
  blends,
  fileName,
  hasMark,
  paint,
  positionLabels,
  positions,
  type BlendMode,
  type Position,
  type WatermarkSpec,
} from "@/lib/image/social-watermark";
import { baseName, cn, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; width: number; height: number };
type Stamp = { name: string; size: number };

const kinds: { value: "text" | "image"; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "image", label: "Image" },
];

export default function Watermarker() {
  const [source, setSource] = useState<Source | null>(null);
  const [stamp, setStamp] = useState<Stamp | null>(null);
  const [kind, setKind] = useState<"text" | "image">("text");
  const [text, setText] = useState("Watermark");
  const [fontSize, setFontSize] = useState(48);
  const [colour, setColour] = useState("#ffffff");
  const [scale, setScale] = useState(20);
  const [opacity, setOpacity] = useState(30);
  const [padding, setPadding] = useState(5);
  const [position, setPosition] = useState<Position>("br");
  const [random, setRandom] = useState({ x: 0.5, y: 0.5 });
  const [tiling, setTiling] = useState(false);
  const [blend, setBlend] = useState<BlendMode>("normal");
  const [error, setError] = useState("");

  const outputScale = source ? Math.min(1, 3072 / Math.max(source.width, source.height)) : 1;
  const outputWidth = source ? Math.round(source.width * outputScale) : 0;
  const outputHeight = source ? Math.round(source.height * outputScale) : 0;

  const bitmap = useRef<ImageBitmap | null>(null);
  const stampBitmap = useRef<ImageBitmap | null>(null);
  const preview = useRef<HTMLCanvasElement>(null);

  useEffect(
    () => () => {
      bitmap.current?.close();
      stampBitmap.current?.close();
      bitmap.current = null;
      stampBitmap.current = null;
    },
    [],
  );

  useEffect(() => {
    const image = bitmap.current;
    const canvas = preview.current;
    if (!image || !canvas || !source) return;
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const context = canvas.getContext("2d");
    if (!context) return;
    const spec: WatermarkSpec = {
      kind,
      text,
      fontSize,
      colour,
      stamp: stampBitmap.current ?? undefined,
      scale,
      opacity: opacity / 100,
      padding,
      position,
      random,
      tiling,
      blend,
    };
    paint(
      context,
      image,
      { width: source.width, height: source.height },
      { width: outputWidth, height: outputHeight },
      spec,
    );
  }, [
    source,
    outputWidth,
    outputHeight,
    stamp,
    kind,
    text,
    fontSize,
    colour,
    scale,
    opacity,
    padding,
    position,
    random,
    tiling,
    blend,
  ]);

  async function addSource(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const decoded = await decodeImage(file);
      bitmap.current?.close();
      bitmap.current = decoded;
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

  async function addStamp(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const decoded = await decodeImage(file);
      stampBitmap.current?.close();
      stampBitmap.current = decoded;
      setStamp({ name: file.name, size: file.size });
      setKind("image");
    } catch {
      setError("The logo could not be read. Try a PNG.");
    }
  }

  function clearStamp() {
    stampBitmap.current?.close();
    stampBitmap.current = null;
    setStamp(null);
    if (kind === "image") setKind("text");
  }

  function reset() {
    bitmap.current?.close();
    stampBitmap.current?.close();
    bitmap.current = null;
    stampBitmap.current = null;
    setSource(null);
    setStamp(null);
    setError("");
  }

  async function download() {
    const canvas = preview.current;
    if (!canvas || !source) return;
    try {
      const blob = await canvasToBlob(canvas, "image/png");
      downloadBlob(blob, fileName(baseName(source.name)));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The image could not be saved.");
    }
  }

  const canDownload = Boolean(source) && hasMark({
    kind,
    text,
    fontSize,
    colour,
    stamp: stampBitmap.current ?? undefined,
    scale,
    opacity: opacity / 100,
    padding,
    position,
    random,
    tiling,
    blend,
  });

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        onFiles={(files) => void addSource(files)}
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
                aria-label="Watermarked image preview"
                className="max-h-[440px] w-auto max-w-full rounded object-contain"
              />
            </div>

            <div className="flex flex-col gap-5">
              <div className="space-y-2">
                <span className="label">Type</span>
                <Segmented
                  label="Type"
                  value={kind}
                  onChange={setKind}
                  options={kinds}
                />
              </div>

              {kind === "text" ? (
                <>
                  <Field label="Text">
                    <input
                      className="field"
                      value={text}
                      maxLength={80}
                      onChange={(event) => setText(event.target.value)}
                    />
                  </Field>
                  <Slider
                    label="Font size"
                    value={fontSize}
                    min={10}
                    max={160}
                    onChange={setFontSize}
                    display={`${fontSize} pt`}
                  />
                  <Field label="Colour">
                    <input
                      type="color"
                      className="h-10 w-full cursor-pointer rounded-lg border border-line bg-bg p-1"
                      value={colour}
                      onChange={(event) => setColour(event.target.value)}
                    />
                  </Field>
                </>
              ) : (
                <>
                  <DropZone
                    accept={IMAGE_ACCEPT}
                    onFiles={(files) => void addStamp(files)}
                    compact
                    title={stamp ? "Replace logo" : "Drop a logo"}
                    hint="PNG"
                  />
                  {stamp ? (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-line bg-bg px-3 py-2 text-xs text-muted">
                      <span className="truncate">{stamp.name}</span>
                      <button type="button" className="btn px-2 py-1 text-[11px]" onClick={clearStamp}>
                        Clear
                      </button>
                    </div>
                  ) : null}
                  <Slider
                    label="Logo width"
                    value={scale}
                    min={5}
                    max={80}
                    onChange={setScale}
                    display={`${scale}%`}
                  />
                </>
              )}

              <Slider
                label="Opacity"
                value={opacity}
                min={0}
                max={100}
                onChange={setOpacity}
                display={`${opacity}%`}
              />
              <Slider
                label="Padding"
                value={padding}
                min={0}
                max={20}
                onChange={setPadding}
                display={`${padding}%`}
              />
              <Field label="Blend">
                <select
                  className="field"
                  value={blend}
                  onChange={(event) => setBlend(event.target.value as BlendMode)}
                >
                  {blends.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="space-y-2">
                <span className="label">Position</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {positions.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={cn(
                        "btn px-1 py-2 text-[10px]",
                        position === item && "border-accent/60 bg-accent/15 text-ink",
                      )}
                      aria-label={positionLabels[item]}
                      aria-pressed={position === item}
                      disabled={tiling}
                      onClick={() => setPosition(item)}
                    >
                      {positionLabels[item]}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={cn(
                    "btn w-full",
                    position === "random" && "border-accent/60 bg-accent/15",
                  )}
                  aria-pressed={position === "random"}
                  disabled={tiling}
                  onClick={() => {
                    setRandom({ x: Math.random(), y: Math.random() });
                    setPosition("random");
                  }}
                >
                  Random position
                </button>
              </div>

              <Check label="Tile" checked={tiling} onChange={setTiling} />

              <Stats
                items={[
                  { label: "output", value: `${outputWidth}×${outputHeight}` },
                  { label: "file", value: formatBytes(source.size) },
                  { label: "position", value: tiling ? "tiled" : positionLabels[position] },
                ]}
              />

              <div className="mt-auto space-y-2">
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  disabled={!canDownload}
                  onClick={() => void download()}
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
