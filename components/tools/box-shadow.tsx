"use client";

import { useRef, useState } from "react";
import { Check, CopyButton, Slider } from "@/components/ui";
import { normaliseHex } from "@/lib/colour/core";

type Layer = {
  id: number;
  x: number;
  y: number;
  blur: number;
  spread: number;
  colour: string;
  alpha: number;
  inset: boolean;
};

export default function BoxShadow() {
  const [layers, setLayers] = useState<Layer[]>([
    { id: 1, x: 0, y: 18, blur: 40, spread: -12, colour: "#000000", alpha: 45, inset: false },
  ]);
  const nextId = useRef(2);

  const css = layers
    .map(
      (layer) =>
        `${layer.inset ? "inset " : ""}${layer.x}px ${layer.y}px ${layer.blur}px ${layer.spread}px ${normaliseHex(layer.colour)}${Math.round((layer.alpha / 100) * 255)
          .toString(16)
          .padStart(2, "0")}`,
    )
    .join(", ");

  function update(id: number, patch: Partial<Layer>) {
    setLayers((current) => current.map((layer) => (layer.id === id ? { ...layer, ...patch } : layer)));
  }

  function add() {
    setLayers((current) => [
      ...current,
      { id: nextId.current++, x: 0, y: 4, blur: 12, spread: 0, colour: "#000000", alpha: 25, inset: false },
    ]);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="flex min-h-64 items-center justify-center rounded-xl border border-line bg-[var(--color-sunken)] p-8">
            <div
              className="flex h-40 w-64 items-center justify-center rounded-2xl bg-[var(--color-panel)] text-sm text-muted"
              style={{ boxShadow: css }}
            >
              box-shadow
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="label">CSS</span>
            <CopyButton value={`box-shadow: ${css};`} label="Copy CSS" />
          </div>
          <pre className="overflow-x-auto rounded-xl border border-line bg-bg/60 p-3 font-mono text-[11px] text-ink">
            {`box-shadow: ${css};`}
          </pre>
        </div>

        <div className="space-y-4">
          {layers.map((layer, index) => (
            <div key={layer.id} className="rounded-xl border border-line bg-bg p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-ink">Layer {index + 1}</span>
                <button
                  type="button"
                  className="btn px-2 py-1 text-[11px]"
                  disabled={layers.length <= 1}
                  onClick={() => setLayers((current) => current.filter((item) => item.id !== layer.id))}
                >
                  Remove
                </button>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2">
                {(
                  [
                    ["X", "x"],
                    ["Y", "y"],
                    ["Blur", "blur"],
                    ["Spread", "spread"],
                  ] as const
                ).map(([label, key]) => (
                  <label key={key} className="flex items-center gap-1.5 text-[11px] text-muted">
                    <span className="w-9 shrink-0">{label}</span>
                    <input
                      type="number"
                      className="field h-8 min-w-0 px-2 text-xs"
                      value={layer[key]}
                      onChange={(event) => update(layer.id, { [key]: Number(event.target.value) })}
                    />
                  </label>
                ))}
              </div>

              <div className="mt-2 flex items-center gap-2">
                <input
                  type="color"
                  className="h-8 w-9 shrink-0 cursor-pointer rounded-lg border border-line bg-bg p-1"
                  value={normaliseHex(layer.colour)}
                  onChange={(event) => update(layer.id, { colour: event.target.value })}
                  aria-label={`Layer ${index + 1} colour`}
                />
                <div className="min-w-0 flex-1">
                  <Slider
                    label="Opacity"
                    value={layer.alpha}
                    min={0}
                    max={100}
                    onChange={(alpha) => update(layer.id, { alpha })}
                    display={`${layer.alpha}%`}
                  />
                </div>
              </div>

              <div className="mt-2">
                <Check
                  label="Inset"
                  checked={layer.inset}
                  onChange={(inset) => update(layer.id, { inset })}
                />
              </div>
            </div>
          ))}

          <button type="button" className="btn w-full" onClick={add} disabled={layers.length >= 4}>
            Add layer
          </button>
        </div>
      </div>
    </div>
  );
}
