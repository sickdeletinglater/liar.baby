"use client";

import { useState } from "react";
import { CopyButton, Slider, Stats } from "@/components/ui";
import { formatRgb, readableText, rgbToHex } from "@/lib/colour/core";

function clamp(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)));
}

function kelvinToRgb(kelvin: number): [number, number, number] {
  const temp = Math.max(1000, Math.min(40000, kelvin)) / 100;
  if (temp <= 66) {
    return [
      255,
      clamp(99.4708025861 * Math.log(temp) - 161.1195681661),
      temp <= 19 ? 0 : clamp(138.5177312231 * Math.log(temp - 10) - 305.0447927307),
    ];
  }
  return [
    clamp(329.698727446 * (temp - 60) ** -0.1332047592),
    clamp(288.1221695283 * (temp - 60) ** -0.0755148492),
    255,
  ];
}

function describe(kelvin: number): string {
  if (kelvin < 2200) return "candle light";
  if (kelvin < 3200) return "warm lamp";
  if (kelvin < 4500) return "soft white";
  if (kelvin < 5800) return "neutral white";
  if (kelvin < 7000) return "daylight";
  if (kelvin < 10000) return "cool daylight";
  return "blue sky";
}

const stops = [1000, 1500, 2000, 2700, 3500, 4500, 5500, 6500, 8000, 10000, 15000, 20000, 40000];

export default function ColourTemperature() {
  const [kelvin, setKelvin] = useState(6500);
  const rgb = kelvinToRgb(kelvin);
  const hex = rgbToHex(...rgb);
  const text = readableText(hex);

  const gradient = stops
    .map((value) => {
      const position =
        ((Math.log(value) - Math.log(1000)) / (Math.log(40000) - Math.log(1000))) * 100;
      return `${rgbToHex(...kelvinToRgb(value))} ${position.toFixed(1)}%`;
    })
    .join(", ");

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-5">
          <div
            className="flex h-48 flex-col items-center justify-center gap-1 rounded-xl border border-line"
            style={{ backgroundColor: hex }}
          >
            <span className="font-mono text-[11px]" style={{ color: text }}>
              {kelvin} K
            </span>
            <span className="font-mono text-2xl font-semibold" style={{ color: text }}>
              {hex.toUpperCase()}
            </span>
            <span className="text-[11px]" style={{ color: text }}>
              {describe(kelvin)}
            </span>
          </div>

          <div>
            <div className="h-8 rounded-lg border border-line" style={{ backgroundImage: `linear-gradient(90deg, ${gradient})` }} />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
              <span>1000 K</span>
              <span>6500 K</span>
              <span>40000 K</span>
            </div>
          </div>

          <Slider
            label="Temperature"
            value={kelvin}
            min={1000}
            max={40000}
            step={100}
            onChange={setKelvin}
            display={`${kelvin} K`}
          />

          <div className="divide-y divide-line border-y border-line">
            {[
              { label: "HEX", value: hex },
              { label: "RGB", value: formatRgb(hex) },
              { label: "KELVIN", value: `${kelvin} K` },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-4 py-3">
                <span className="w-16 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  {item.label}
                </span>
                <code className="min-w-0 flex-1 truncate font-mono text-sm text-ink/90">
                  {item.value}
                </code>
                <CopyButton value={item.value} className="px-2 py-1 text-[11px]" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-[12px] leading-relaxed text-muted">
            Black-body light follows a known curve. Film and stage lights are rated in kelvin, so a
            3200 K lamp reads warmer than a 5600 K daylight source.
          </p>
          <Stats
            items={[
              { label: "red", value: String(rgb[0]) },
              { label: "green", value: String(rgb[1]) },
              { label: "blue", value: String(rgb[2]) },
            ]}
          />
          <div className="grid grid-cols-3 gap-2">
            {[2700, 4000, 5600, 6500, 9000, 15000].map((value) => (
              <button
                key={value}
                type="button"
                className="rounded-lg border border-line p-2 text-center text-[10px] text-muted transition-colors hover:text-ink"
                onClick={() => setKelvin(value)}
              >
                <span
                  className="mx-auto mb-1 block h-8 w-full rounded"
                  style={{ backgroundColor: rgbToHex(...kelvinToRgb(value)) }}
                />
                {value} K
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
