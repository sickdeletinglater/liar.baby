"use client";

import { useEffect, useMemo, useState } from "react";
import JSZip from "jszip";
import { Check, DropZone, Field, Note, Segmented, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import {
  RISO_INKS,
  inkName,
  separateRiso,
  type RisoResult,
  type RisoSettings,
} from "@/lib/print/riso";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

const DEFAULTS: RisoSettings = {
  inkA: "#ff4c65",
  inkB: "#0078bf",
  black: true,
  halftone: 0.25,
  contrast: 1.2,
};

const MAX_EDGE = 1600;

export default function RisoSeparator() {
  const [source, setSource] = useState<HTMLCanvasElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState("");
  const [sourceName, setSourceName] = useState("");
  const [sourceSize, setSourceSize] = useState(0);
  const [settings, setSettings] = useState<RisoSettings>(DEFAULTS);
  const [result, setResult] = useState<RisoResult | null>(null);
  const [active, setActive] = useState("composite");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!source) {
      setResult(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setBusy(true);
      try {
        setResult(separateRiso(source, settings));
        setActive("composite");
        setError("");
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "The image could not be separated.");
      } finally {
        setBusy(false);
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [source, settings]);

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const bitmap = await decodeImage(file);
      const scale = Math.min(1, MAX_EDGE / bitmap.width, MAX_EDGE / bitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is not available in this browser.");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      setSource(canvas);
      setOriginalUrl(canvas.toDataURL("image/png"));
      setSourceName(file.name);
      setSourceSize(file.size);
      setActive("composite");
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
    }
  }

  function update(patch: Partial<RisoSettings>) {
    setSettings((current) => ({ ...current, ...patch }));
  }

  const options = useMemo(
    () => [
      { value: "composite", label: "Composite" },
      ...(result?.layers.map((layer, index) => ({
        value: String(index),
        label: layer.name,
      })) ?? []),
    ],
    [result],
  );

  const previewUrl =
    active === "composite"
      ? result?.compositeUrl ?? originalUrl
      : result?.layers[Number(active)]?.url ?? originalUrl;

  async function downloadZip() {
    if (!source || !result) return;
    setBusy(true);
    try {
      const zip = new JSZip();
      for (const [index, layer] of result.layers.entries()) {
        const blob = await canvasToBlob(layer.canvas);
        zip.file(`${String(index + 1).padStart(2, "0")}-${layer.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`, await blob.arrayBuffer());
      }
      const composite = await canvasToBlob(result.composite);
      zip.file("composite.png", await composite.arrayBuffer());
      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(blob, `${baseName(sourceName || "image")}-riso.zip`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The ZIP could not be made.");
    } finally {
      setBusy(false);
    }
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
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-muted">
            <span className="max-w-full truncate text-ink/90">{sourceName}</span>
            <span>{formatBytes(sourceSize)}</span>
            <span>
              {source.width} × {source.height}
            </span>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_290px]">
            <div className="space-y-3">
              <div className="checker relative flex min-h-80 items-center justify-center overflow-hidden rounded-lg border border-line p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Riso separation preview"
                  className="max-h-[440px] w-auto max-w-full object-contain"
                />
                {busy ? (
                  <span className="absolute bottom-3 right-3 rounded border border-line bg-bg/90 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
                    working
                  </span>
                ) : null}
              </div>
              {result ? (
                <div className="flex flex-wrap gap-2">
                  {result.layers.map((layer) => (
                    <span
                      key={layer.name}
                      className="flex items-center gap-1.5 rounded-full border border-line bg-panel-2 px-2.5 py-1 text-[11px] text-muted"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-white/20"
                        style={{ background: layer.color }}
                      />
                      {layer.name} · {Math.round(layer.coverage * 100)}%
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="flex flex-col gap-5">
              <Field label="Preview">
                <Segmented
                  label="Preview layer"
                  value={active}
                  onChange={setActive}
                  options={options}
                />
              </Field>

              <Field label="Spot ink A" hint={inkName(settings.inkA)}>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    className="h-9 w-12 cursor-pointer rounded border border-line bg-bg"
                    value={settings.inkA}
                    onChange={(event) => update({ inkA: event.target.value })}
                  />
                  <select
                    className="field"
                    value={settings.inkA}
                    onChange={(event) => update({ inkA: event.target.value })}
                  >
                    {RISO_INKS.map((ink) => (
                      <option key={ink.name} value={ink.hex}>
                        {ink.name}
                      </option>
                    ))}
                  </select>
                </div>
              </Field>

              <Field label="Spot ink B" hint={inkName(settings.inkB)}>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    className="h-9 w-12 cursor-pointer rounded border border-line bg-bg"
                    value={settings.inkB}
                    onChange={(event) => update({ inkB: event.target.value })}
                  />
                  <select
                    className="field"
                    value={settings.inkB}
                    onChange={(event) => update({ inkB: event.target.value })}
                  >
                    {RISO_INKS.map((ink) => (
                      <option key={ink.name} value={ink.hex}>
                        {ink.name}
                      </option>
                    ))}
                  </select>
                </div>
              </Field>

              <Check
                label="Black plate"
                checked={settings.black}
                onChange={(black) => update({ black })}
              />

              <Slider
                label="Halftone"
                value={settings.halftone}
                min={0}
                max={1}
                step={0.05}
                onChange={(halftone) => update({ halftone })}
                display={`${Math.round(settings.halftone * 100)}%`}
              />
              <Slider
                label="Contrast"
                value={settings.contrast}
                min={0.5}
                max={2.5}
                step={0.1}
                onChange={(contrast) => update({ contrast })}
                display={`${settings.contrast.toFixed(1)}×`}
              />

              <Stats
                items={[
                  { label: "layers", value: result ? String(result.layers.length) : "—" },
                  { label: "size", value: source ? `${source.width}×${source.height}` : "—" },
                  { label: "mode", value: settings.black ? "3 plates" : "2 plates" },
                ]}
              />

              <div className="mt-auto space-y-2">
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  disabled={!result || busy}
                  onClick={() => void downloadZip()}
                >
                  Download ZIP
                </button>
                <button
                  type="button"
                  className="btn w-full"
                  onClick={() => {
                    setSource(null);
                    setOriginalUrl("");
                    setResult(null);
                    setSourceName("");
                    setSourceSize(0);
                    setError("");
                  }}
                >
                  Clear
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
