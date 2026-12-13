"use client";

import { useEffect, useRef, useState } from "react";
import { CopyButton, DropZone, Note, Stats } from "@/components/ui";
import { formatBytes } from "@/lib/utils";

type Swatch = { hex: string; share: number };

type Atlas = {
  name: string;
  size: number;
  type: string;
  width: number;
  height: number;
  ratio: string;
  megapixels: string;
  average: string;
  palette: Swatch[];
  transparent: boolean;
  url: string;
};

const SAMPLE = 160;

function hex(value: number): string {
  return value.toString(16).padStart(2, "0");
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function ratioOf(width: number, height: number): string {
  const divisor = gcd(width, height);
  const w = width / divisor;
  const h = height / divisor;
  return w <= 40 && h <= 40 ? `${w}:${h}` : (width / height).toFixed(3);
}

function readAtlas(file: File): Promise<Atlas> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, SAMPLE / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) {
        reject(new Error("no canvas"));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);

      let r = 0;
      let g = 0;
      let b = 0;
      let weight = 0;
      let transparent = false;
      const buckets = new Map<number, { count: number; r: number; g: number; b: number }>();

      for (let index = 0; index < data.length; index += 4) {
        const alpha = data[index + 3];
        const red = data[index];
        const green = data[index + 1];
        const blue = data[index + 2];
        if (alpha < 255) transparent = true;
        if (alpha < 16) continue;

        r += red * alpha;
        g += green * alpha;
        b += blue * alpha;
        weight += alpha;

        const key = ((red >> 4) << 8) | ((green >> 4) << 4) | (blue >> 4);
        const bucket = buckets.get(key);
        if (bucket) {
          bucket.count += 1;
          bucket.r += red;
          bucket.g += green;
          bucket.b += blue;
        } else {
          buckets.set(key, { count: 1, r: red, g: green, b: blue });
        }
      }

      const pixels = data.length / 4;
      const palette = [...buckets.values()]
        .sort((first, second) => second.count - first.count)
        .slice(0, 6)
        .map((bucket) => ({
          hex: `#${hex(Math.round(bucket.r / bucket.count))}${hex(Math.round(bucket.g / bucket.count))}${hex(
            Math.round(bucket.b / bucket.count),
          )}`,
          share: Math.round((bucket.count / pixels) * 100),
        }));

      resolve({
        name: file.name,
        size: file.size,
        type: file.type || file.name.split(".").pop()?.toUpperCase() || "unknown",
        width: image.naturalWidth,
        height: image.naturalHeight,
        ratio: ratioOf(image.naturalWidth, image.naturalHeight),
        megapixels: ((image.naturalWidth * image.naturalHeight) / 1_000_000).toFixed(2),
        average: weight
          ? `#${hex(Math.round(r / weight))}${hex(Math.round(g / weight))}${hex(Math.round(b / weight))}`
          : "#000000",
        palette,
        transparent,
        url,
      });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("bad image"));
    };
    image.src = url;
  });
}

export default function ImageAtlas() {
  const [atlas, setAtlas] = useState<Atlas | null>(null);
  const [error, setError] = useState("");
  const url = useRef("");

  useEffect(
    () => () => {
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );

  async function load(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const next = await readAtlas(file);
      if (url.current) URL.revokeObjectURL(url.current);
      url.current = next.url;
      setAtlas(next);
    } catch {
      setError("That file is not an image this browser can open.");
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        onFiles={(files) => void load(files)}
        accept="image/*"
        compact={Boolean(atlas)}
        title="Drop an image here"
        hint="PNG, JPG, WebP, AVIF, GIF"
      />

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      {atlas ? (
        <div className="mt-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="flex items-center justify-center rounded-xl border border-line bg-[var(--color-sunken)] p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={atlas.url}
                alt={atlas.name}
                className="max-h-[320px] w-auto max-w-full rounded-lg object-contain"
              />
            </div>

            <div className="space-y-3">
              <p className="truncate text-sm font-medium text-ink">{atlas.name}</p>
              <Stats
                items={[
                  { label: "size", value: formatBytes(atlas.size) },
                  { label: "dimensions", value: `${atlas.width} × ${atlas.height}` },
                  { label: "ratio", value: atlas.ratio },
                  { label: "megapixels", value: atlas.megapixels },
                  { label: "type", value: atlas.type },
                  { label: "alpha", value: atlas.transparent ? "yes" : "no" },
                ]}
              />
              <div className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="h-8 w-8 shrink-0 rounded-lg border border-line"
                  style={{ background: atlas.average }}
                />
                <span className="font-mono text-xs text-ink">{atlas.average}</span>
                <span className="text-[11px] text-muted">average</span>
                <CopyButton
                  value={atlas.average}
                  label="Copy"
                  className="btn-ghost ml-auto px-2 py-1 text-[11px]"
                />
              </div>
            </div>
          </div>

          <div>
            <p className="label">Dominant colours</p>
            <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {atlas.palette.map((swatch) => (
                <li
                  key={swatch.hex}
                  className="flex items-center gap-2 rounded-xl border border-line bg-bg p-2"
                >
                  <span
                    aria-hidden
                    className="h-8 w-8 shrink-0 rounded-lg border border-line"
                    style={{ background: swatch.hex }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11.5px] text-ink">{swatch.hex}</p>
                    <p className="text-[11px] text-muted">{swatch.share}%</p>
                  </div>
                  <CopyButton value={swatch.hex} label="Copy" className="btn-ghost px-2 py-1 text-[11px]" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
