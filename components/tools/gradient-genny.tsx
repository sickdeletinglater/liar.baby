"use client";

import { useMemo, useRef, useState } from "react";
import { CopyButton, Slider } from "@/components/ui";
import { canvasToBlob } from "@/lib/image/canvas";
import { gradientPresets } from "@/lib/colour/data";
import { normaliseHex } from "@/lib/colour/core";
import { downloadBlob } from "@/lib/utils";

type Stop = { id: number; color: string };

export default function GradientGenny() {
  const [stops, setStops] = useState<Stop[]>([
    { id: 1, color: "#2e1065" },
    { id: 2, color: "#a855f7" },
    { id: 3, color: "#f0abfc" },
  ]);
  const [angle, setAngle] = useState(135);
  const nextId = useRef(4);

  const css = useMemo(() => {
    const parts = stops.map((stop, index) => {
      const position = stops.length === 1 ? 0 : Math.round((index / (stops.length - 1)) * 100);
      return `${stop.color} ${position}%`;
    });
    return `linear-gradient(${angle}deg, ${parts.join(", ")})`;
  }, [angle, stops]);

  function updateStop(id: number, color: string) {
    setStops((current) =>
      current.map((stop) => (stop.id === id ? { ...stop, color: normaliseHex(color, stop.color) } : stop)),
    );
  }

  function addStop() {
    const last = stops[stops.length - 1]?.color ?? "#a855f7";
    setStops((current) => [...current, { id: nextId.current++, color: last }]);
  }

  function applyPreset(colors: readonly string[]) {
    const next = colors.map((color) => ({ id: nextId.current++, color }));
    setStops(next);
    setAngle(135);
  }

  async function download() {
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 900;
    const context = canvas.getContext("2d");
    if (!context) return;
    const radians = ((angle - 90) * Math.PI) / 180;
    const dx = Math.cos(radians);
    const dy = Math.sin(radians);
    const length = Math.abs(canvas.width * dx) + Math.abs(canvas.height * dy);
    const gradient = context.createLinearGradient(
      canvas.width / 2 - (dx * length) / 2,
      canvas.height / 2 - (dy * length) / 2,
      canvas.width / 2 + (dx * length) / 2,
      canvas.height / 2 + (dy * length) / 2,
    );
    stops.forEach((stop, index) => {
      gradient.addColorStop(stops.length === 1 ? 0 : index / (stops.length - 1), stop.color);
    });
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
    const blob = await canvasToBlob(canvas, "image/png");
    downloadBlob(blob, "gradient.png");
  }

  return (
    <div className="card p-5 sm:p-6">
      <div
        className="aspect-[16/9] w-full rounded-2xl border border-line"
        style={{ backgroundImage: css }}
        role="img"
        aria-label="Gradient preview"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {gradientPresets.map((preset) => (
          <button
            key={preset.name}
            type="button"
            className="flex items-center gap-2 rounded-lg border border-line bg-bg/60 px-2 py-1 text-xs text-muted hover:text-ink"
            onClick={() => applyPreset(preset.colors)}
          >
            <span
              className="h-4 w-8 rounded"
              style={{ backgroundImage: `linear-gradient(135deg, ${preset.colors.join(", ")})` }}
            />
            {preset.name}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_1fr]">
        <div>
          <Slider
            label="Angle"
            value={angle}
            min={0}
            max={360}
            onChange={setAngle}
            display={`${angle}°`}
          />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" className="btn" onClick={addStop} disabled={stops.length >= 6}>
              Add stop
            </button>
            <button type="button" className="btn btn-primary" onClick={() => void download()}>
              Download PNG
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {stops.map((stop, index) => (
            <div key={stop.id} className="flex items-center gap-2">
              <input
                type="color"
                className="h-9 w-10 cursor-pointer rounded-lg border border-line bg-bg p-1"
                value={stop.color}
                onChange={(event) => updateStop(stop.id, event.target.value)}
                aria-label={`Stop ${index + 1} colour`}
              />
              <input
                className="field flex-1 font-mono text-xs"
                value={stop.color}
                onChange={(event) => updateStop(stop.id, event.target.value)}
                aria-label={`Stop ${index + 1} hex`}
              />
              <button
                type="button"
                className="btn px-2"
                disabled={stops.length <= 2}
                onClick={() => setStops((current) => current.filter((item) => item.id !== stop.id))}
                aria-label={`Remove stop ${index + 1}`}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-2">
          <span className="label">CSS</span>
          <CopyButton value={`background: ${css};`} label="Copy CSS" />
        </div>
        <pre className="mt-2 overflow-x-auto rounded-xl border border-line bg-bg/60 p-3 font-mono text-[11px] text-ink">
          {`background: ${css};`}
        </pre>
      </div>
    </div>
  );
}
