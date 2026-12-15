"use client";

import { useEffect, useRef, useState } from "react";
import { Check, DropZone, Note, Segmented, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, decodeImage } from "@/lib/image/canvas";
import { type Fit, createStillsGif, frameHeight } from "@/lib/image/stills-gif";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Frame = {
  id: string;
  name: string;
  width: number;
  height: number;
  bitmap: ImageBitmap;
};

type Output = {
  url: string;
  blob: Blob;
  width: number;
  height: number;
  frames: number;
};

const FITS: { value: Fit; label: string }[] = [
  { value: "cover", label: "Fill" },
  { value: "contain", label: "Fit" },
];

const MAX_FRAMES = 300;

export default function ImageToGif() {
  const [frames, setFrames] = useState<Frame[]>([]);
  const [width, setWidth] = useState(480);
  const [delay, setDelay] = useState(200);
  const [fit, setFit] = useState<Fit>("cover");
  const [loop, setLoop] = useState(true);
  const [output, setOutput] = useState<Output | null>(null);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const held = useRef(new Map<string, ImageBitmap>());
  const outputUrl = useRef("");

  useEffect(
    () => () => {
      held.current.forEach((bitmap) => bitmap.close());
      held.current.clear();
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    },
    [],
  );

  function dropOutput() {
    if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    outputUrl.current = "";
    setOutput(null);
    setProgress(0);
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= frames.length) return;
    const next = [...frames];
    [next[index], next[target]] = [next[target], next[index]];
    setFrames(next);
    dropOutput();
  }

  function remove(id: string) {
    held.current.get(id)?.close();
    held.current.delete(id);
    setFrames((current) => current.filter((frame) => frame.id !== id));
    dropOutput();
  }

  async function addFiles(files: File[]) {
    setError("");
    dropOutput();
    const room = MAX_FRAMES - frames.length;
    if (room <= 0) {
      setError(`The frame list is full. ${MAX_FRAMES} images is the limit.`);
      return;
    }
    const added: Frame[] = [];
    for (const file of files.slice(0, room)) {
      try {
        const bitmap = await decodeImage(file);
        const id = `${file.name}-${Date.now()}-${added.length}`;
        held.current.set(id, bitmap);
        added.push({
          id,
          name: file.name,
          width: bitmap.width,
          height: bitmap.height,
          bitmap,
        });
      } catch {
        setError("One file could not be read as an image. Try PNG, JPG or WebP.");
      }
    }
    if (added.length) setFrames((current) => [...current, ...added]);
  }

  function clear() {
    held.current.forEach((bitmap) => bitmap.close());
    held.current.clear();
    setFrames([]);
    dropOutput();
    setError("");
  }

  async function make() {
    if (!frames.length || busy) return;
    setBusy(true);
    setError("");
    dropOutput();
    try {
      const result = await createStillsGif(
        frames.map((frame) => frame.bitmap),
        { width, delay, loop, fit, background: "#ffffff" },
        setProgress,
      );
      const url = URL.createObjectURL(result.blob);
      outputUrl.current = url;
      setOutput({ ...result, url });
      setProgress(1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The GIF could not be built.");
    } finally {
      setBusy(false);
    }
  }

  const height = frames.length ? frameHeight(width, frames[0].width, frames[0].height) : 0;
  const name = frames.length ? baseName(frames[0].name) : "animation";

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        multiple
        onFiles={(files) => void addFiles(files)}
        compact={frames.length > 0}
        title="Drop the still images, in order"
        hint="PNG, JPG, WebP. Add them in the order they should play."
      />

      {frames.length ? (
        <>
          <div className="mt-4 divide-y divide-line rounded-lg border border-line">
            {frames.map((frame, index) => (
              <div key={frame.id} className="flex items-center gap-2 px-3 py-2">
                <span className="w-5 shrink-0 font-mono text-[11px] text-muted">{index + 1}</span>
                <span className="min-w-0 flex-1 truncate text-sm text-ink">{frame.name}</span>
                <span className="shrink-0 font-mono text-[11px] text-muted">
                  {frame.width}×{frame.height}
                </span>
                <button
                  type="button"
                  className="btn px-2 py-0.5 text-[11px]"
                  aria-label={`Move ${frame.name} up`}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="btn px-2 py-0.5 text-[11px]"
                  aria-label={`Move ${frame.name} down`}
                  disabled={index === frames.length - 1}
                  onClick={() => move(index, 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="btn px-2 py-0.5 text-[11px]"
                  aria-label={`Remove ${frame.name}`}
                  onClick={() => remove(frame.id)}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Slider
              label="Width"
              value={width}
              min={120}
              max={800}
              step={20}
              onChange={setWidth}
              display={`${width} px`}
            />
            <Slider
              label="Delay per frame"
              value={delay}
              min={20}
              max={2000}
              step={10}
              onChange={setDelay}
              display={`${(delay / 1000).toFixed(2)} s`}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Segmented label="Frame fit" value={fit} onChange={setFit} options={FITS} />
            <Check label="Loop for ever" checked={loop} onChange={setLoop} />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "frames", value: `${frames.length}` },
                { label: "canvas", value: `${width}×${height}` },
                { label: "length", value: `${((frames.length * delay) / 1000).toFixed(1)} s` },
                { label: "progress", value: busy ? `${Math.round(progress * 100)}%` : "—" },
              ]}
            />
            <div className="flex gap-2">
              <button type="button" className="btn px-3 py-1 text-xs" onClick={clear}>
                Clear
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void make()}
                disabled={busy || frames.length < 2}
              >
                {busy ? "Working…" : "Make GIF"}
              </button>
            </div>
          </div>

          {output ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <img
                src={output.url}
                alt="Animated GIF preview"
                className="mx-auto max-h-[360px] max-w-full rounded-lg"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats
                  items={[
                    { label: "size", value: `${output.width}×${output.height}` },
                    { label: "frames", value: `${output.frames}` },
                    { label: "file", value: formatBytes(output.blob.size) },
                  ]}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => downloadBlob(output.blob, `${name}.gif`)}
                >
                  Download GIF
                </button>
              </div>
            </div>
          ) : null}

          <div className="mt-4">
            <Note>
              A GIF holds 256 colours per frame and it grows fast. Many large frames can make a
              file of several megabytes. Lower the width or add fewer frames when the file is too
              big.
            </Note>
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
