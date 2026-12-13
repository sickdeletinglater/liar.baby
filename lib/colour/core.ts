import { colornames } from "color-name-list";
import {
  harmonyModes,
  tailwindTargets,
  visionMatrices,
  type HarmonyMode,
  type VisionType,
} from "./data";

export type Rgb = [number, number, number];
export type Hsl = [number, number, number];

const nameByHex = new Map<string, string>();
const nameByWord = new Map<string, string>();

for (const entry of colornames) {
  const hex = entry.hex.toLowerCase();
  if (!nameByHex.has(hex)) nameByHex.set(hex, entry.name);
  if (!nameByWord.has(entry.name.toLowerCase())) nameByWord.set(entry.name.toLowerCase(), entry.hex);
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function hexToRgb(value: string): Rgb | null {
  let hex = value.trim().toLowerCase().replace(/^#/, "");
  if (hex.length === 3 || hex.length === 4) {
    hex = hex.slice(0, 3).split("").map((part) => part + part).join("");
  }
  if (hex.length === 8) hex = hex.slice(0, 6);
  if (!/^[0-9a-f]{6}$/.test(hex)) return null;
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
}

export function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((value) => Math.round(clamp(value, 0, 255)).toString(16).padStart(2, "0")).join("")}`;
}

export function parseColour(value: string): Rgb | null {
  const input = value.trim();
  const hex = hexToRgb(input);
  if (hex) return hex;

  const named = nameByWord.get(input.toLowerCase());
  if (named) return hexToRgb(named);

  const rgbMatch = /^rgba?\(([^)]+)\)$/i.exec(input);
  if (rgbMatch) {
    const parts = rgbMatch[1]!.split(",").slice(0, 3).map((part) => Number.parseFloat(part.trim()));
    if (parts.length === 3 && parts.every(Number.isFinite)) {
      return [clamp(parts[0]!, 0, 255), clamp(parts[1]!, 0, 255), clamp(parts[2]!, 0, 255)];
    }
  }

  const hslMatch = /^hsla?\(([^)]+)\)$/i.exec(input);
  if (hslMatch) {
    const parts = hslMatch[1]!.split(",").slice(0, 3).map((part) => Number.parseFloat(part.trim()));
    if (parts.length === 3 && parts.every(Number.isFinite)) {
      return hslToRgb(parts[0]!, parts[1]!, parts[2]!);
    }
  }

  return null;
}

export function normaliseHex(value: string, fallback = "#a855f7"): string {
  const rgb = parseColour(value);
  return rgb ? rgbToHex(...rgb) : fallback;
}

export function rgbToHsl(r: number, g: number, b: number): Hsl {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  let hue = 0;
  let saturation = 0;
  if (max !== min) {
    const delta = max - min;
    saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    if (max === red) hue = ((green - blue) / delta + (green < blue ? 6 : 0)) / 6;
    else if (max === green) hue = ((blue - red) / delta + 2) / 6;
    else hue = ((red - green) / delta + 4) / 6;
  }
  return [hue * 360, saturation * 100, lightness * 100];
}

export function hslToRgb(h: number, s: number, l: number): Rgb {
  const hue = ((h % 360) + 360) % 360 / 360;
  const saturation = clamp(s, 0, 100) / 100;
  const lightness = clamp(l, 0, 100) / 100;
  if (saturation === 0) {
    const value = Math.round(lightness * 255);
    return [value, value, value];
  }
  const q = lightness < 0.5 ? lightness * (1 + saturation) : lightness + saturation - lightness * saturation;
  const p = 2 * lightness - q;
  const hueToRgb = (t: number) => {
    let value = t;
    if (value < 0) value += 1;
    if (value > 1) value -= 1;
    if (value < 1 / 6) return p + (q - p) * 6 * value;
    if (value < 1 / 2) return q;
    if (value < 2 / 3) return p + (q - p) * (2 / 3 - value) * 6;
    return p;
  };
  return [
    Math.round(hueToRgb(hue + 1 / 3) * 255),
    Math.round(hueToRgb(hue) * 255),
    Math.round(hueToRgb(hue - 1 / 3) * 255),
  ];
}

export function hslToHex(h: number, s: number, l: number): string {
  return rgbToHex(...hslToRgb(h, s, l));
}

export function formatRgb(hex: string): string {
  const rgb = hexToRgb(hex);
  return rgb ? `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})` : "";
}

export function formatHsl(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return "";
  const [h, s, l] = rgbToHsl(...rgb);
  return `hsl(${h.toFixed(1)}, ${s.toFixed(1)}%, ${l.toFixed(1)}%)`;
}

export function formatCmyk(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return "";
  const [r, g, b] = rgb;
  const key = 1 - Math.max(r, g, b) / 255;
  if (key === 1) return "cmyk(0%, 0%, 0%, 100%)";
  const one = (channel: number) => Math.round(((1 - channel / 255 - key) / (1 - key)) * 100);
  return `cmyk(${one(r)}%, ${one(g)}%, ${one(b)}%, ${Math.round(key * 100)}%)`;
}

export function luminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const one = luminance(hexA);
  const two = luminance(hexB);
  return (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
}

export function readableText(hex: string): "#ffffff" | "#09070f" {
  return contrastRatio(hex, "#ffffff") >= contrastRatio(hex, "#09070f") ? "#ffffff" : "#09070f";
}

export function closestName(hex: string): string {
  const exact = nameByHex.get(hex.toLowerCase());
  if (exact) return exact;
  const rgb = hexToRgb(hex);
  if (!rgb) return "Unknown";
  let best = "Unknown";
  let bestDistance = Infinity;
  for (const entry of colornames) {
    const other = hexToRgb(entry.hex);
    if (!other) continue;
    const distance = (rgb[0] - other[0]) ** 2 + (rgb[1] - other[1]) ** 2 + (rgb[2] - other[2]) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = entry.name;
    }
    if (distance === 0) break;
  }
  return best;
}

export function mix(hexA: string, hexB: string, amount: number): string {
  const a = hexToRgb(hexA) ?? [0, 0, 0];
  const b = hexToRgb(hexB) ?? [0, 0, 0];
  const t = clamp(amount, 0, 1);
  return rgbToHex(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
}

export function tint(hex: string, amount: number): string {
  return mix(hex, "#ffffff", amount);
}

export function shade(hex: string, amount: number): string {
  return mix(hex, "#000000", amount);
}

export function rotate(hex: string, degrees: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const [h, s, l] = rgbToHsl(...rgb);
  return hslToHex(h + degrees, s, l);
}

export function harmony(hex: string, mode: HarmonyMode): { label: string; hex: string }[] {
  const rgb = hexToRgb(hex);
  if (!rgb) return [];
  const [h, s, l] = rgbToHsl(...rgb);
  if (mode === "monochromatic") {
    return [
      { label: "Lighter", hex: hslToHex(h, s, l + 26) },
      { label: "Light", hex: hslToHex(h, s, l + 13) },
      { label: "Base", hex },
      { label: "Dark", hex: hslToHex(h, s, l - 13) },
      { label: "Darker", hex: hslToHex(h, s, l - 26) },
    ];
  }
  const selected = harmonyModes.find((item) => item.id === mode) ?? harmonyModes[0];
  return selected.angles.map((angle) => ({
    label: angle === 0 ? "Base" : `${angle > 0 ? "+" : ""}${angle}°`,
    hex: hslToHex(h + angle, s, l),
  }));
}

export function tailwindRamp(hex: string): { level: number; hex: string }[] {
  const rgb = hexToRgb(hex);
  if (!rgb) return [];
  const [h, s] = rgbToHsl(...rgb);
  return tailwindTargets.map(([level, lightness]) => ({
    level,
    hex: hslToHex(h, s, lightness),
  }));
}

export function simulate(hex: string, type: VisionType): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const matrix = visionMatrices[type];
  return rgbToHex(
    matrix[0][0] * rgb[0] + matrix[0][1] * rgb[1] + matrix[0][2] * rgb[2],
    matrix[1][0] * rgb[0] + matrix[1][1] * rgb[1] + matrix[1][2] * rgb[2],
    matrix[2][0] * rgb[0] + matrix[2][1] * rgb[1] + matrix[2][2] * rgb[2],
  );
}

export function randomHex(): string {
  const value = Math.floor(Math.random() * 0xffffff);
  return `#${value.toString(16).padStart(6, "0")}`;
}

export function extractPalette(data: ImageData, count = 6): string[] {
  const buckets = new Map<number, { r: number; g: number; b: number; total: number }>();
  const pixels = data.width * data.height;
  const step = Math.max(1, Math.floor(pixels / 24000));
  for (let index = 0; index < pixels; index += step) {
    const at = index * 4;
    if (data.data[at + 3]! < 128) continue;
    const r = data.data[at]!;
    const g = data.data[at + 1]!;
    const b = data.data[at + 2]!;
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const current = buckets.get(key);
    if (current) {
      current.r += r;
      current.g += g;
      current.b += b;
      current.total += 1;
    } else {
      buckets.set(key, { r, g, b, total: 1 });
    }
  }
  const ordered = [...buckets.values()].sort((a, b) => b.total - a.total);
  const picked: Rgb[] = [];
  for (const bucket of ordered) {
    const candidate: Rgb = [
      Math.round(bucket.r / bucket.total),
      Math.round(bucket.g / bucket.total),
      Math.round(bucket.b / bucket.total),
    ];
    if (picked.every((other) => (candidate[0] - other[0]) ** 2 + (candidate[1] - other[1]) ** 2 + (candidate[2] - other[2]) ** 2 > 1100)) {
      picked.push(candidate);
    }
    if (picked.length >= count) break;
  }
  return picked.map((color) => rgbToHex(...color));
}
