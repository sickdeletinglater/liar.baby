"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Field, Note, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import {
  renderEditor,
  type Crop,
  type EditOptions,
  type Rotation,
} from "@/lib/image/edit";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; bitmap: ImageBitmap };

const START_CROP: Crop = { left: 0, top: 0, right: 0, bottom: 0 };

export default function Substrata() {
  const [source, setSource] = useState<Source | null>(null);
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [saturation, setSaturation] = useState(0);
  const [rotation, setRotation] = useState<Rotation>(0);
  const [crop, setCrop] = useState<Crop>(START_CROP);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [error, setError] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sourceRef = useRef<Source | null>(null);

  const options: EditOptions = { brightness, contrast, saturation, rotation, crop };

  useEffect(
    () => () => {
      sourceRef.current?.bitmap.close();
      sourceRef.current = null;
    },
    [],
  );

  useEffect(() => {
    if (!source) return;
    try {
      const rendered = renderEditor(source.bitmap, options, 1600);
      const target = canvasRef.current;
      if (!target) return;
      target.width = rendered.width;
      target.height = rendered.height;
      target.getContext("2d")?.drawImage(rendered, 0, 0);
      setDimensions({ width: rendered.width, height: rendered.height });
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The preview could not be rendered.");
    }
  }, [source, brightness, contrast, saturation, rotation, crop]);

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const bitmap = await decodeImage(file);
      sourceRef.current?.bitmap.close();
      const next = { name: file.name, size: file.size, bitmap };
      sourceRef.current = next;
      setSource(next);
      setBrightness(0);
      setContrast(0);
      setSaturation(0);
      setRotation(0);
      setCrop(START_CROP);
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
    }
  }

  function reset() {
    sourceRef.current?.bitmap.close();
    sourceRef.current = null;
    setSource(null);
    setBrightness(0);
    setContrast(0);
    setSaturation(0);
    setRotation(0);
    setCrop(START_CROP);
    setDimensions({ width: 0, height: 0 });
    setError("");
  }

  async function download() {
    if (!source) return;
    try {
      const canvas = renderEditor(source.bitmap, options, 6000);
      const blob = await canvasToBlob(canvas, "image/png");
      downloadBlob(blob, `${baseName(source.name)}-substrata.png`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The PNG could not be created.");
    }
  }

  function setSide(side: keyof Crop, value: number) {
    setCrop((current) => {
      const next = { ...current, [side]: Math.min(45, Math.max(0, value)) };
      if (next.left + next.right > 90) {
        if (side === "left") next.right = 90 - next.left;
        else next.left = 90 - next.right;
      }
      if (next.top + next.bottom > 90) {
        if (side === "top") next.bottom = 90 - next.top;
        else next.top = 90 - next.bottom;
      }
      return next;
    });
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
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
            <div className="checker flex min-h-80 items-center justify-center overflow-hidden rounded-xl border border-line p-3">
              <canvas
                ref={canvasRef}
                aria-label="Edited image preview"
                className="max-h-[460px] max-w-full object-contain"
              />
            </div>

            <div className="flex flex-col gap-4">
              <Slider
                label="Brightness"
                value={brightness}
                min={-100}
                max={100}
                onChange={setBrightness}
                display={`${brightness > 0 ? "+" : ""}${brightness}%`}
              />
              <Slider
                label="Contrast"
                value={contrast}
                min={-100}
                max={100}
                onChange={setContrast}
                display={`${contrast > 0 ? "+" : ""}${contrast}%`}
              />
              <Slider
                label="Saturation"
                value={saturation}
                min={-100}
                max={100}
                onChange={setSaturation}
                display={`${saturation > 0 ? "+" : ""}${saturation}%`}
              />

              <Field label="Rotation">
                <select
                  className="field"
                  value={rotation}
                  onChange={(event) => setRotation(Number(event.target.value) as Rotation)}
                  aria-label="Rotation"
                >
                  <option value={0}>0°</option>
                  <option value={90}>90°</option>
                  <option value={180}>180°</option>
                  <option value={270}>270°</option>
                </select>
              </Field>

              <div className="space-y-3 rounded-xl border border-line bg-bg p-3">
                <span className="label">Crop</span>
                <Slider
                  label="Left"
                  value={crop.left}
                  min={0}
                  max={45}
                  onChange={(value) => setSide("left", value)}
                  display={`${crop.left}%`}
                />
                <Slider
                  label="Right"
                  value={crop.right}
                  min={0}
                  max={45}
                  onChange={(value) => setSide("right", value)}
                  display={`${crop.right}%`}
                />
                <Slider
                  label="Top"
                  value={crop.top}
                  min={0}
                  max={45}
                  onChange={(value) => setSide("top", value)}
                  display={`${crop.top}%`}
                />
                <Slider
                  label="Bottom"
                  value={crop.bottom}
                  min={0}
                  max={45}
                  onChange={(value) => setSide("bottom", value)}
                  display={`${crop.bottom}%`}
                />
              </div>

              <Stats
                items={[
                  { label: "source", value: `${source.bitmap.width}×${source.bitmap.height}` },
                  { label: "preview", value: `${dimensions.width}×${dimensions.height}` },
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
