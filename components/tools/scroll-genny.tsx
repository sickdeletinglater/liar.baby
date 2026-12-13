"use client";

import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import { DropZone, Field, Note, Segmented, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { drawSlide, fileName, geometry, type Fill } from "@/lib/image/social-scroll";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Source = { name: string; size: number; width: number; height: number };

const shapes = [
  { value: "4:5", label: "4:5 Portrait" },
  { value: "1:1", label: "1:1 Square" },
];

const fills: { value: Fill; label: string }[] = [
  { value: "blur", label: "Blur" },
  { value: "solid", label: "Solid colour" },
];

export default function ScrollGenerator() {
  const [source, setSource] = useState<Source | null>(null);
  const [shape, setShape] = useState("4:5");
  const [fill, setFill] = useState<Fill>("blur");
  const [colour, setColour] = useState("#000000");
  const [slides, setSlides] = useState<string[]>([]);
  const [blobs, setBlobs] = useState<Blob[]>([]);
  const [busy, setBusy] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [error, setError] = useState("");

  const bitmap = useRef<ImageBitmap | null>(null);
  const slideUrls = useRef<string[]>([]);
  const runId = useRef(0);

  const ratio = shape === "1:1" ? 1 : 0.8;
  const geo = source ? geometry({ width: source.width, height: source.height }, ratio) : null;

  useEffect(
    () => () => {
      bitmap.current?.close();
      bitmap.current = null;
      slideUrls.current.forEach((url) => URL.revokeObjectURL(url));
      slideUrls.current = [];
    },
    [],
  );

  useEffect(() => {
    const image = bitmap.current;
    if (!source || !image) return;
    const id = ++runId.current;
    const next = geometry({ width: source.width, height: source.height }, ratio);
    setBusy(true);
    const timer = window.setTimeout(() => {
      void (async () => {
        const urls: string[] = [];
        const nextBlobs: Blob[] = [];
        for (let index = 0; index < next.count; index += 1) {
          const canvas = drawSlide(image, next, index, fill, colour);
          const blob = await canvasToBlob(canvas, "image/png");
          nextBlobs.push(blob);
          urls.push(URL.createObjectURL(blob));
        }
        if (id !== runId.current) {
          urls.forEach((url) => URL.revokeObjectURL(url));
          return;
        }
        const old = slideUrls.current;
        slideUrls.current = urls;
        setSlides(urls);
        setBlobs(nextBlobs);
        old.forEach((url) => URL.revokeObjectURL(url));
        setBusy(false);
        setError("");
      })().catch((cause: unknown) => {
        if (id !== runId.current) return;
        setBusy(false);
        setError(cause instanceof Error ? cause.message : "The slides could not be built.");
      });
    }, 120);

    return () => window.clearTimeout(timer);
  }, [source, ratio, fill, colour]);

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const decoded = await decodeImage(file);
      bitmap.current?.close();
      bitmap.current = decoded;
      setSlides([]);
      setBlobs([]);
      setSource({
        name: file.name,
        size: file.size,
        width: decoded.width,
        height: decoded.height,
      });
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
    }
  }

  function reset() {
    runId.current += 1;
    bitmap.current?.close();
    bitmap.current = null;
    slideUrls.current.forEach((url) => URL.revokeObjectURL(url));
    slideUrls.current = [];
    setSlides([]);
    setBlobs([]);
    setSource(null);
    setBusy(false);
    setError("");
  }

  async function downloadAll() {
    if (!source || !blobs.length) return;
    setZipping(true);
    setError("");
    try {
      const zip = new JSZip();
      blobs.forEach((blob, index) => {
        zip.file(fileName(baseName(source.name), index), blob);
      });
      const archive = await zip.generateAsync({ type: "blob" });
      downloadBlob(archive, `${baseName(source.name)}-scroll.zip`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The ZIP could not be built.");
    } finally {
      setZipping(false);
    }
  }

  function downloadSlide(index: number) {
    const blob = blobs[index];
    if (!blob || !source) return;
    downloadBlob(blob, fileName(baseName(source.name), index));
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        onFiles={(files) => void addFile(files)}
        compact={Boolean(source)}
        title="Drop a wide image or paste here"
        hint="PNG, JPG, WebP"
      />

      {source ? (
        <>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
            <div className="min-h-80 overflow-hidden rounded-lg border border-line bg-panel-2 p-4">
              {slides.length ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {slides.map((url, index) => (
                    <div key={url} className="min-w-0">
                      <img
                        src={url}
                        alt={`Scroll slide ${index + 1}`}
                        className="w-full rounded border border-line bg-bg"
                      />
                      <button
                        type="button"
                        className="btn mt-1.5 w-full px-2 py-1 text-[11px]"
                        onClick={() => downloadSlide(index)}
                      >
                        PNG {index + 1}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="flex min-h-72 items-center justify-center text-sm text-muted">
                  {busy ? "Building slides…" : "Your slides appear here."}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-5">
              <div className="space-y-2">
                <span className="label">Shape</span>
                <Segmented
                  label="Shape"
                  value={shape}
                  onChange={setShape}
                  options={shapes}
                />
              </div>

              <div className="space-y-2">
                <span className="label">Fill edges</span>
                <Segmented
                  label="Fill edges"
                  value={fill}
                  onChange={setFill}
                  options={fills}
                />
              </div>

              {fill === "solid" ? (
                <Field label="Fill colour">
                  <input
                    type="color"
                    className="h-10 w-full cursor-pointer rounded-lg border border-line bg-bg p-1"
                    value={colour}
                    onChange={(event) => setColour(event.target.value)}
                  />
                </Field>
              ) : null}

              <Stats
                items={[
                  { label: "slides", value: geo ? `${geo.count}` : "—" },
                  { label: "size", value: geo ? `${geo.tileWidth}×${geo.height}` : "—" },
                  { label: "source", value: `${source.width}×${source.height}` },
                ]}
              />

              <div className="rounded-lg border border-line bg-bg p-3 font-mono text-[10px] text-muted">
                {source.name} · {formatBytes(source.size)}
              </div>

              <div className="mt-auto space-y-2">
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  disabled={!blobs.length || busy || zipping}
                  onClick={() => void downloadAll()}
                >
                  {zipping ? "Preparing…" : "Download ZIP"}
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
