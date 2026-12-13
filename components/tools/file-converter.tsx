"use client";

import { useEffect, useState } from "react";
import JSZip from "jszip";
import { DropZone, Field, Note } from "@/components/ui";
import { blankCanvas, canEncode, canvasFrom, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { encodeWav } from "@/lib/audio/wav";
import { loadPdfJs } from "@/lib/pdf/core";
import { createGif } from "@/lib/video/gif";
import { useVideoSource } from "@/lib/video/source";
import {
  detectKind,
  KIND_LABEL,
  targetsFor,
  type FileKind,
  type Target,
} from "@/lib/convert/detect";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Result = { blob: Blob; name: string; detail: string };

export default function FileConverter() {
  const { source, meta, videoRef, load, clear: clearSource, readMeta } = useVideoSource();
  const [file, setFile] = useState<File | null>(null);
  const [kind, setKind] = useState<FileKind | null>(null);
  const [avif, setAvif] = useState(false);
  const [targets, setTargets] = useState<Target[]>([]);
  const [target, setTarget] = useState("");
  const [quality, setQuality] = useState(0.9);
  const [fps, setFps] = useState(10);
  const [width, setWidth] = useState(480);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setAvif(canEncode("image/avif"));
  }, []);

  function choose(files: File[]) {
    const next = files[0];
    if (!next) return;
    const detected = detectKind(next);
    const list = targetsFor(detected, avif);
    setFile(next);
    setKind(detected);
    setTargets(list);
    setTarget(list[0]?.id ?? "");
    setResult(null);
    setError("");
    setProgress(0);
    if (detected === "video") load([next]);
    else clearSource();
  }

  function reset() {
    setFile(null);
    setKind(null);
    setTargets([]);
    setTarget("");
    setResult(null);
    setError("");
    setProgress(0);
    clearSource();
  }

  async function convertImage(input: File, chosen: Target): Promise<Result> {
    const bitmap = await decodeImage(input);
    const canvas = canvasFrom(bitmap);
    let out = canvas;

    if (chosen.mime === "image/jpeg") {
      const flat = blankCanvas(canvas.width, canvas.height);
      const context = flat.getContext("2d");
      if (context) {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, flat.width, flat.height);
        context.drawImage(canvas, 0, 0);
      }
      out = flat;
    }

    const blob = await canvasToBlob(out, chosen.mime ?? "image/png", quality);
    return {
      blob,
      name: `${baseName(input.name)}.${chosen.ext}`,
      detail: `${out.width}×${out.height}`,
    };
  }

  async function convertAudio(input: File): Promise<Result> {
    const context = new AudioContext();
    try {
      const buffer = await context.decodeAudioData(await input.arrayBuffer());
      const blob = encodeWav(buffer);
      return {
        blob,
        name: `${baseName(input.name)}.wav`,
        detail: `${buffer.duration.toFixed(1)}s, ${buffer.numberOfChannels === 1 ? "mono" : "stereo"}`,
      };
    } finally {
      void context.close();
    }
  }

  async function convertVideo(): Promise<Result> {
    const video = videoRef.current;
    if (!video || !meta || !file) throw new Error("The video is still loading. Try again in a moment.");
    if (meta.duration < 0.1) throw new Error("The video is too short to convert.");
    const gif = await createGif(video, 0, meta.duration, fps, width, setProgress);
    return {
      blob: gif.blob,
      name: `${baseName(file.name)}.gif`,
      detail: `${gif.frames} frames, ${gif.width}×${gif.height}`,
    };
  }

  async function convertPdf(input: File, chosen: Target): Promise<Result> {
    const pdfjs = await loadPdfJs();
    const task = pdfjs.getDocument({ data: new Uint8Array(await input.arrayBuffer()) });
    const pdf = await task.promise;
    const pages: { name: string; blob: Blob }[] = [];
    const base = baseName(input.name);

    for (let number = 1; number <= pdf.numPages; number += 1) {
      const page = await pdf.getPage(number);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("The browser could not draw the page.");
      if (chosen.mime === "image/jpeg") {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
      }

      await page.render({ canvas, viewport }).promise;
      const blob = await new Promise<Blob | null>((done) =>
        canvas.toBlob(done, chosen.mime ?? "image/png", quality),
      );
      if (blob) {
        pages.push({
          name: `${base}-page-${String(number).padStart(2, "0")}.${chosen.ext}`,
          blob,
        });
      }
      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();
      setProgress(number / pdf.numPages);
    }

    await task.destroy();
    if (!pages.length) throw new Error("The PDF had no pages to convert.");

    if (pages.length === 1) {
      return { blob: pages[0].blob, name: pages[0].name, detail: "1 page" };
    }

    const zip = new JSZip();
    for (const page of pages) zip.file(page.name, page.blob);
    const blob = await zip.generateAsync({ type: "blob" });
    return { blob, name: `${base}-pages.zip`, detail: `${pages.length} pages` };
  }

  async function convert() {
    if (!file || !kind || busy) return;
    const chosen = targets.find((item) => item.id === target);
    if (!chosen) return;

    setBusy(true);
    setError("");
    setResult(null);
    setProgress(0);

    try {
      let output: Result;
      if (kind === "image") output = await convertImage(file, chosen);
      else if (kind === "audio") output = await convertAudio(file);
      else if (kind === "video") output = await convertVideo();
      else output = await convertPdf(file, chosen);
      setResult(output);
      setProgress(1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The conversion did not work.");
    } finally {
      setBusy(false);
    }
  }

  const kindName = kind ? KIND_LABEL[kind] : "";
  const needsQuality = kind === "image" || kind === "pdf";

  return (
    <div>
      <DropZone
        onFiles={choose}
        title="Drop any file here"
        hint="Images, audio, video and PDF. The type is detected for you."
      />

      {file ? (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-card p-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ink">{file.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                {formatBytes(file.size)} · {kindName}
                {meta && kind === "video" ? ` · ${meta.duration.toFixed(1)}s` : ""}
              </p>
            </div>
            <button type="button" className="btn px-2.5 py-1 text-xs" onClick={reset} disabled={busy}>
              Change file
            </button>
          </div>

          {targets.length ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Convert to">
                <select
                  className="field"
                  value={target}
                  onChange={(event) => setTarget(event.target.value)}
                  disabled={busy || targets.length === 1}
                >
                  {targets.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </Field>

              {needsQuality && target !== "png" ? (
                <Field label="Quality" hint={`${Math.round(quality * 100)}%`}>
                  <input
                    type="range"
                    className="range mt-3 w-full"
                    min={0.3}
                    max={1}
                    step={0.05}
                    value={quality}
                    disabled={busy}
                    onChange={(event) => setQuality(Number(event.target.value))}
                  />
                </Field>
              ) : null}

              {kind === "video" ? (
                <>
                  <Field label="Frames per second" hint={`${fps}`}>
                    <input
                      type="range"
                      className="range mt-3 w-full"
                      min={5}
                      max={20}
                      step={1}
                      value={fps}
                      disabled={busy}
                      onChange={(event) => setFps(Number(event.target.value))}
                    />
                  </Field>
                  <Field label="Width" hint={`${width}px`}>
                    <input
                      type="range"
                      className="range mt-3 w-full"
                      min={240}
                      max={800}
                      step={40}
                      value={width}
                      disabled={busy}
                      onChange={(event) => setWidth(Number(event.target.value))}
                    />
                  </Field>
                </>
              ) : null}
            </div>
          ) : (
            <div className="mt-4">
              <Note>This file type has no conversion here. Try an image, a video, an audio file or a PDF.</Note>
            </div>
          )}

          {targets.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={convert} disabled={busy || !target}>
                {busy ? "Converting…" : "Convert"}
              </button>
              {result ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() => downloadBlob(result.blob, result.name)}
                >
                  Download {formatBytes(result.blob.size)}
                </button>
              ) : null}
            </div>
          ) : null}

          {busy && progress > 0 && progress < 1 ? (
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-1 rounded-full bg-[var(--color-accent)]"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          ) : null}

          {result ? (
            <div className="mt-3 rounded-xl border border-line bg-card p-3">
              <p className="text-[13px] font-medium text-ink">{result.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                {result.detail} · {formatBytes(result.blob.size)}
              </p>
            </div>
          ) : null}
        </>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      {kind === "video" && source ? (
        <video
          ref={videoRef}
          src={source.url}
          muted
          playsInline
          preload="auto"
          className="hidden"
          onLoadedMetadata={(event) => readMeta(event.currentTarget)}
        />
      ) : null}
    </div>
  );
}
