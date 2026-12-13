"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note } from "@/components/ui";

type Color = { r: number; g: number; b: number; a: number };

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let red = 0;
  let green = 0;
  let blue = 0;
  if (h < 60) [red, green] = [c, x];
  else if (h < 120) [red, green] = [x, c];
  else if (h < 180) [green, blue] = [c, x];
  else if (h < 240) [green, blue] = [x, c];
  else if (h < 300) [red, blue] = [x, c];
  else [red, blue] = [c, x];
  return {
    r: Math.round((red + m) * 255),
    g: Math.round((green + m) * 255),
    b: Math.round((blue + m) * 255),
  };
}

function rgbToHsl({ r, g, b }: Color): { h: number; s: number; l: number } {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const l = (max + min) / 2;
  const delta = max - min;
  if (delta === 0) return { h: 0, s: 0, l: l * 100 };
  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let h = 0;
  if (max === red) h = ((green - blue) / delta) % 6;
  else if (max === green) h = (blue - red) / delta + 2;
  else h = (red - green) / delta + 4;
  h *= 60;
  if (h < 0) h += 360;
  return { h, s: s * 100, l: l * 100 };
}

function parseColor(raw: string): Color | null {
  const value = raw.trim().toLowerCase();

  if (/^#?[0-9a-f]{3,8}$/.test(value) && !value.startsWith("rgb") && !value.startsWith("hsl")) {
    let hex = value.replace("#", "");
    if (![3, 4, 6, 8].includes(hex.length)) return null;
    if (hex.length <= 4) hex = hex.split("").map((char) => char + char).join("");
    return {
      r: Number.parseInt(hex.slice(0, 2), 16),
      g: Number.parseInt(hex.slice(2, 4), 16),
      b: Number.parseInt(hex.slice(4, 6), 16),
      a: hex.length === 8 ? Number.parseInt(hex.slice(6, 8), 16) / 255 : 1,
    };
  }

  const rgb = value.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const parts = rgb[1].split(/[,\s/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const channel = (part: string) =>
      part.endsWith("%") ? (Number.parseFloat(part) / 100) * 255 : Number.parseFloat(part);
    const r = channel(parts[0]);
    const g = channel(parts[1]);
    const b = channel(parts[2]);
    const a = parts[3]
      ? parts[3].endsWith("%")
        ? Number.parseFloat(parts[3]) / 100
        : Number.parseFloat(parts[3])
      : 1;
    if ([r, g, b, a].some((item) => Number.isNaN(item))) return null;
    if ([r, g, b].some((item) => item < 0 || item > 255)) return null;
    return { r: Math.round(r), g: Math.round(g), b: Math.round(b), a: clamp(a, 0, 1) };
  }

  const hsl = value.match(/^hsla?\(([^)]+)\)$/);
  if (hsl) {
    const parts = hsl[1].split(/[,\s/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const hue = Number.parseFloat(parts[0]);
    const sat = Number.parseFloat(parts[1]);
    const light = Number.parseFloat(parts[2]);
    if ([hue, sat, light].some((item) => Number.isNaN(item))) return null;
    const a = parts[3]
      ? parts[3].endsWith("%")
        ? Number.parseFloat(parts[3]) / 100
        : Number.parseFloat(parts[3])
      : 1;
    const rgb = hslToRgb(((hue % 360) + 360) % 360, clamp(sat, 0, 100) / 100, clamp(light, 0, 100) / 100);
    return { ...rgb, a: clamp(a, 0, 1) };
  }

  return null;
}

function toHex({ r, g, b, a }: Color): string {
  const base = [r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("");
  const alpha = Math.round(a * 255);
  return `#${base}${alpha < 255 ? alpha.toString(16).padStart(2, "0") : ""}`;
}

function toRgbString({ r, g, b, a }: Color): string {
  return a < 1 ? `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(2))})` : `rgb(${r}, ${g}, ${b})`;
}

function toHslString(color: Color): string {
  const { h, s, l } = rgbToHsl(color);
  const body = `${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%`;
  return color.a < 1 ? `hsla(${body}, ${Number(color.a.toFixed(2))})` : `hsl(${body})`;
}

function luminance({ r, g, b }: Color): number {
  const channel = (value: number) => {
    const ratio = value / 255;
    return ratio <= 0.03928 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(first: number, second: number): number {
  const light = Math.max(first, second);
  const dark = Math.min(first, second);
  return (light + 0.05) / (dark + 0.05);
}

export default function ColorConverter() {
  const [value, setValue] = useState("#c9f158");
  const color = parseColor(value);

  const values = useMemo(() => {
    if (!color) return [];
    return [
      { label: "HEX", value: toHex(color) },
      { label: "RGB", value: toRgbString(color) },
      { label: "HSL", value: toHslString(color) },
    ];
  }, [color]);

  const light = color ? luminance(color) : 0;
  const onWhite = contrast(light, 1);
  const onBlack = contrast(light, 0);
  const hex = color ? toHex(color) : "#000000";
  const picker = `#${[color?.r ?? 0, color?.g ?? 0, color?.b ?? 0]
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          <Field label="Color value" hint="HEX, rgb() or hsl()">
            <input
              className="field font-mono text-sm uppercase"
              value={value}
              spellCheck={false}
              onChange={(event) => setValue(event.target.value)}
              placeholder="#c9f158"
              aria-label="Color value"
            />
          </Field>

          <div className="divide-y divide-line border-y border-line">
            {values.map((item) => (
              <div key={item.label} className="flex items-center gap-4 py-3">
                <span className="w-12 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  {item.label}
                </span>
                <code className="min-w-0 flex-1 truncate font-mono text-sm text-ink/90">{item.value}</code>
                <CopyButton value={item.value} className="px-2 py-1 text-[11px]" />
              </div>
            ))}
          </div>

          {color ? (
            <div className="space-y-1 font-mono text-[11px] text-muted">
              <p>
                white text · {onWhite.toFixed(2)}:1{" "}
                <span className={onWhite >= 4.5 ? "text-accent" : "text-muted/60"}>
                  {onWhite >= 7 ? "AAA" : onWhite >= 4.5 ? "AA" : "fails AA"}
                </span>
              </p>
              <p>
                black text · {onBlack.toFixed(2)}:1{" "}
                <span className={onBlack >= 4.5 ? "text-accent" : "text-muted/60"}>
                  {onBlack >= 7 ? "AAA" : onBlack >= 4.5 ? "AA" : "fails AA"}
                </span>
              </p>
            </div>
          ) : (
            <Note>Enter a valid color.</Note>
          )}
        </div>

        <div className="space-y-3">
          <div
            className="checker flex h-32 items-center justify-center overflow-hidden rounded-lg border border-line"
            aria-hidden
          >
            <div
              className="flex h-full w-full items-center justify-center font-mono text-xs"
              style={{ backgroundColor: color ? toRgbString(color) : "#000000" }}
            >
              <span style={{ color: onBlack >= onWhite ? "#000" : "#fff" }}>{hex.toUpperCase()}</span>
            </div>
          </div>
          <input
            type="color"
            aria-label="Pick a color"
            value={picker}
            onChange={(event) => setValue(event.target.value)}
            className="h-10 w-full cursor-pointer rounded-md border border-line bg-bg p-1"
          />
          <div className="flex gap-2">
            <CopyButton value={hex} label="Copy" className="flex-1" />
            <button
              type="button"
              className="btn"
              onClick={() => setValue("#c9f158")}
              aria-label="Reset color"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
