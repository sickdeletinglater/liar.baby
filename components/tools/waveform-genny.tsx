"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import {
  AUDIO_ACCEPT,
  channelsOf,
  decodeAudioFile,
  drawWaveform,
  extractPeaks,
  formatDb,
  formatTime,
  peakDb,
  type WaveformPeaks,
} from "@/lib/audio/tools";
import { baseName, cn, downloadBlob, formatBytes } from "@/lib/utils";

const SIZES = [
  { label: "SoundCloud", width: 1500, height: 500 },
  { label: "Open Graph", width: 1200, height: 630 },
  { label: "Full HD", width: 1920, height: 1080 },
  { label: "Square", width: 1200, height: 1200 },
  { label: "Custom", width: 0, height: 0 },
];

type Source = {
  name: string;
  size: number;
  duration: number;
  sampleRate: number;
  channels: number;
  peak: number;
};

function svgFor(
  peaks: WaveformPeaks,
  width: number,
  height: number,
  wave: string,
  background: string,
): string {
  const columns = peaks.min.length;
  const bars: string[] = [];
  for (let column = 0; column < columns; column += 1) {
    const barWidth = width / columns;
    const top = height / 2 - peaks.max[column] * (height / 2);
    const bottom = height / 2 - peaks.min[column] * (height / 2);
    bars.push(
      `<rect x="${(column * barWidth).toFixed(2)}" y="${top.toFixed(2)}" width="${Math.max(1, barWidth).toFixed(2)}" height="${Math.max(1, bottom - top).toFixed(2)}" fill="${wave}"/>`,
    );
  }
  const backdrop =
    background === "transparent"
      ? ""
      : `<rect width="${width}" height="${height}" fill="${background}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${backdrop}${bars.join("")}</svg>`;
}

export default function WaveformGenny() {
  const [source, setSource] = useState<Source | null>(null);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [customWidth, setCustomWidth] = useState(1200);
  const [customHeight, setCustomHeight] = useState(630);
  const [detail, setDetail] = useState(4);
  const [format, setFormat] = useState<"png" | "svg">("png");
  const [wave, setWave] = useState("#a855f7");
  const [background, setBackground] = useState("#0c0816");
  const [transparent, setTransparent] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);

  const preset = SIZES[sizeIndex];
  const width = preset.width || Math.min(4000, Math.max(100, customWidth));
  const height = preset.height || Math.min(4000, Math.max(100, customHeight));
  const fill = transparent ? "transparent" : background;
  const peaks = useMemo(
    () =>
      buffer
        ? extractPeaks(channelsOf(buffer), Math.max(24, Math.floor(width / Math.max(1, detail))))
        : null,
    [buffer, width, detail],
  );

  useEffect(() => {
    if (!canvas.current || !peaks) return;
    drawWaveform(canvas.current, peaks, {
      width,
      height,
      color: wave,
      background: fill,
    });
  }, [peaks, width, height, wave, fill]);

  async function load(files: File[]) {
    const file = files[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const decoded = await decodeAudioFile(file);
      const channels = channelsOf(decoded);
      setBuffer(decoded);
      setSource({
        name: file.name,
        size: file.size,
        duration: decoded.duration,
        sampleRate: decoded.sampleRate,
        channels: decoded.numberOfChannels,
        peak: peakDb(channels),
      });
    } catch {
      setError("This file could not be decoded as audio. Try MP3, WAV, M4A, AAC or OGG.");
      setBuffer(null);
      setSource(null);
    } finally {
      setBusy(false);
    }
  }

  function download() {
    if (!source || !peaks) return;
    const name = `${baseName(source.name)}-waveform`;
    if (format === "svg") {
      downloadBlob(
        new Blob([svgFor(peaks, width, height, wave, fill)], { type: "image/svg+xml" }),
        `${name}.svg`,
      );
      return;
    }
    canvas.current?.toBlob((blob) => {
      if (blob) downloadBlob(blob, `${name}.png`);
    }, "image/png");
  }

  function clear() {
    setBuffer(null);
    setSource(null);
    setError("");
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={AUDIO_ACCEPT}
        onFiles={load}
        compact={Boolean(source)}
        title="Drop an audio file or paste here"
        hint="MP3, WAV, M4A, AAC, OGG, FLAC"
      />

      {source ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{source.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                {formatBytes(source.size)} · {formatTime(source.duration)} · {source.sampleRate} Hz ·{" "}
                {source.channels} ch
              </p>
            </div>
            <button type="button" className="btn px-2 py-1 text-xs" onClick={clear}>
              Clear
            </button>
          </div>

          <div className={cn("mt-5 rounded-xl border border-line p-2", transparent && "checker")}>
            <canvas
              ref={canvas}
              aria-label="Waveform preview"
              className="block h-auto w-full rounded-lg"
            />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <span className="label">Size</span>
              <select
                className="field"
                value={sizeIndex}
                onChange={(event) => setSizeIndex(Number(event.target.value))}
              >
                {SIZES.map((item, index) => (
                  <option key={item.label} value={index}>
                    {item.label}
                    {item.width ? ` · ${item.width}×${item.height}` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <span className="label">Format</span>
              <Segmented
                label="Image format"
                value={format}
                onChange={setFormat}
                options={[
                  { value: "png", label: "PNG" },
                  { value: "svg", label: "SVG" },
                ]}
              />
            </div>
            {!preset.width ? (
              <>
                <div className="space-y-1.5">
                  <span className="label">Width</span>
                  <input
                    type="number"
                    className="field"
                    min={100}
                    max={4000}
                    step={10}
                    value={customWidth}
                    onChange={(event) => setCustomWidth(Number(event.target.value))}
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="label">Height</span>
                  <input
                    type="number"
                    className="field"
                    min={100}
                    max={4000}
                    step={10}
                    value={customHeight}
                    onChange={(event) => setCustomHeight(Number(event.target.value))}
                  />
                </div>
              </>
            ) : null}
            <div className="space-y-1.5">
              <span className="label">Wave colour</span>
              <input
                type="color"
                aria-label="Wave colour"
                className="h-10 w-full rounded-lg border border-line bg-bg p-1"
                value={wave}
                onChange={(event) => setWave(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <span className="label">Background</span>
              <input
                type="color"
                aria-label="Background colour"
                className="h-10 w-full rounded-lg border border-line bg-bg p-1 disabled:opacity-40"
                value={background}
                disabled={transparent}
                onChange={(event) => setBackground(event.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Check
                label="Transparent background"
                checked={transparent}
                onChange={setTransparent}
              />
            </div>
          </div>

          <div className="mt-4">
            <Slider
              label="Detail"
              value={detail}
              min={1}
              max={12}
              onChange={setDetail}
              display={`${detail} px`}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-primary" onClick={download}>
              Download {format.toUpperCase()}
            </button>
            <Stats
              items={[
                { label: "size", value: `${width}×${height}` },
                { label: "peak", value: formatDb(source.peak, "dBFS") },
                { label: "duration", value: formatTime(source.duration) },
              ]}
            />
          </div>
        </>
      ) : null}

      {busy ? (
        <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-accent">
          Working…
        </p>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
