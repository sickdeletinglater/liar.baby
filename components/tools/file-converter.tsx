"use client";

import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import { DropZone, Field, Note, Segmented, Slider } from "@/components/ui";
import { blankCanvas, canEncode, canvasFrom, canvasToBlob, decodeImage } from "@/lib/image/canvas";
import { encodeMp3 } from "@/lib/audio/mp3";
import { encodeWav } from "@/lib/audio/wav";
import { loadPdfJs } from "@/lib/pdf/core";
import { createGif } from "@/lib/video/gif";
import { useVideoSource } from "@/lib/video/source";
import {
  detectKind,
  KIND_LABEL,
  sourceExtension,
  targetsFor,
  type FileKind,
  type Target,
} from "@/lib/convert/detect";
import { baseName, cn, downloadBlob, formatBytes } from "@/lib/utils";

type Result = { blob: Blob; name: string; detail: string };

function KindIcon({ kind, className }: { kind: FileKind; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {kind === "image" ? (
        <>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="m21 16-5-5L5 20" />
        </>
      ) : null}
      {kind === "audio" ? (
        <>
          <path d="M9 17V6l10-2v11" />
          <circle cx="6" cy="17" r="3" />
          <circle cx="16" cy="15" r="3" />
        </>
      ) : null}
      {kind === "video" ? (
        <>
          <rect x="2.5" y="5" width="19" height="14" rx="2" />
          <path d="m10 9 5 3-5 3z" />
        </>
      ) : null}
      {kind === "pdf" || kind === "text" || kind === "other" ? (
        <>
          <path d="M7 3h7l4 4v14H7z" />
          <path d="M14 3v4h4" />
        </>
      ) : null}
    </svg>
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function plainText(value: string, ext: string): string {
  if (ext !== "html") return value;
  const doc = new DOMParser().parseFromString(value, "text/html");
  return doc.body?.textContent ?? value;
}

export default function FileConverter() {
  const { source, meta, videoRef, load, clear: clearSource, readMeta } = useVideoSource();
  const [file, setFile] = useState<File | null>(null);
  const [kind, setKind] = useState<FileKind | null>(null);
  const [ext, setExt] = useState("");
  const [avif, setAvif] = useState(false);
  const [targets, setTargets] = useState<Target[]>([]);
  const [target, setTarget] = useState("");
  const [quality, setQuality] = useState(0.9);
  const [maxWidth, setMaxWidth] = useState(0);
  const [bitrate, setBitrate] = useState(192);
  const [fps, setFps] = useState(10);
  const [width, setWidth] = useState(480);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [textPreview, setTextPreview] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");

  const previewRef = useRef("");

  useEffect(() => {
    setAvif(canEncode("image/avif"));
  }, []);

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  function clearPreview() {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = "";
    setPreviewUrl("");
    setTextPreview("");
  }

  function choose(files: File[]) {
    const next = files[0];
    if (!next) return;
    const detected = detectKind(next);
    const source = sourceExtension(next);
    setFile(next);
    setKind(detected);
    setExt(source);
    setTargets(targetsFor(detected, avif, source));
    setTarget(targetsFor(detected, avif, source)[0]?.id ?? "");
    setResult(null);
    setError("");
    setProgress(0);
    clearPreview();
    if (detected === "video") load([next]);
    else clearSource();
  }

  function reset() {
    setFile(null);
    setKind(null);
    setExt("");
    setTargets([]);
    setTarget("");
    setResult(null);
    setError("");
    setProgress(0);
    clearPreview();
    clearSource();
  }

  async function convertImage(input: File, chosen: Target): Promise<Result> {
    const bitmap = await decodeImage(input);
    const canvas = canvasFrom(bitmap, maxWidth > 0 ? maxWidth : Infinity);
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
    bitmap.close();
    return {
      blob,
      name: `${baseName(input.name)}.${chosen.ext}`,
      detail: `${out.width}×${out.height}`,
    };
  }

  async function convertAudio(input: File, chosen: Target): Promise<Result> {
    const context = new AudioContext();
    try {
      const buffer = await context.decodeAudioData(await input.arrayBuffer());
      const base = `${buffer.duration.toFixed(1)}s · ${buffer.numberOfChannels === 1 ? "mono" : "stereo"} · ${(buffer.sampleRate / 1000).toFixed(1)} kHz`;

      if (chosen.id === "mp3") {
        const blob = await encodeMp3(buffer, bitrate, setProgress);
        return {
          blob,
          name: `${baseName(input.name)}.mp3`,
          detail: `${base} · ${bitrate} kbps`,
        };
      }

      return {
        blob: encodeWav(buffer),
        name: `${baseName(input.name)}.wav`,
        detail: `${base} · 16-bit`,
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
      detail: `${gif.frames} frames · ${gif.width}×${gif.height}`,
    };
  }

  async function convertText(input: File, chosen: Target): Promise<Result> {
    if (input.size > 20 * 1024 * 1024) throw new Error("Choose a text file smaller than 20 MB.");
    const plain = plainText(await input.text(), ext);
    const body =
      chosen.id === "html"
        ? `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>${escapeHtml(baseName(input.name))}</title>\n</head>\n<body>\n<pre>${escapeHtml(plain)}</pre>\n</body>\n</html>\n`
        : plain;
    return {
      blob: new Blob([body], { type: chosen.mime ?? "text/plain" }),
      name: `${baseName(input.name)}.${chosen.ext}`,
      detail: `${plain.length.toLocaleString()} characters`,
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
    return { blob, name: `${base}-pages.zip`, detail: `${pages.length} pages, zipped` };
  }

  async function convert() {
    if (!file || !kind || busy) return;
    const chosen = targets.find((item) => item.id === target);
    if (!chosen) return;

    setBusy(true);
    setError("");
    setResult(null);
    setProgress(0);
    clearPreview();

    try {
      let output: Result;
      if (kind === "image") output = await convertImage(file, chosen);
      else if (kind === "audio") output = await convertAudio(file, chosen);
      else if (kind === "video") output = await convertVideo();
      else if (kind === "text") output = await convertText(file, chosen);
      else output = await convertPdf(file, chosen);

      if (kind === "text") {
        setTextPreview((await output.blob.text()).slice(0, 800));
      } else {
        const url = URL.createObjectURL(output.blob);
        previewRef.current = url;
        setPreviewUrl(url);
      }
      setResult(output);
      setProgress(1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The conversion did not work.");
    } finally {
      setBusy(false);
    }
  }

  const kindName = kind ? KIND_LABEL[kind] : "";
  const chosen = targets.find((item) => item.id === target);
  const percent = Math.round(progress * 100);
  const needsQuality = (kind === "image" || kind === "pdf") && target !== "png";
  const hasOptions =
    needsQuality ||
    kind === "image" ||
    (kind === "audio" && target === "mp3") ||
    kind === "video";

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        compact={Boolean(file)}
        onFiles={choose}
        title="Drop any file here"
        hint="Images, audio, video, PDF and text. The type is detected for you."
      />

      {file && kind ? (
        <>
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-bg p-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line bg-card text-muted">
              <KindIcon kind={kind} className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ink">{file.name}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 font-mono text-[11px] text-muted">
                <span className="uppercase tracking-wide">{kindName}</span>
                <span className="text-line-strong">·</span>
                <span>{formatBytes(file.size)}</span>
                {meta && kind === "video" ? (
                  <>
                    <span className="text-line-strong">·</span>
                    <span>
                      {meta.duration.toFixed(1)}s · {meta.width}×{meta.height}
                    </span>
                  </>
                ) : null}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost px-2.5 py-1 text-xs"
              onClick={reset}
              disabled={busy}
            >
              Change
            </button>
          </div>

          {targets.length ? (
            <>
              <div className="mt-5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="label">Convert to</span>
                  <span className="font-mono text-[11px] text-muted">
                    {kindName} → {chosen?.label ?? "—"}
                  </span>
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {targets.map((item) => {
                    const active = item.id === target;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        disabled={busy}
                        onClick={() => {
                          setTarget(item.id);
                          setResult(null);
                          setError("");
                          clearPreview();
                        }}
                        className={cn(
                          "rounded-xl border px-3 py-2.5 text-left transition-colors disabled:opacity-60",
                          active
                            ? "border-accent bg-accent/[0.07]"
                            : "border-line bg-bg hover:border-line-strong hover:bg-hover",
                        )}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-medium text-ink">{item.label}</span>
                          <span
                            className={cn(
                              "grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                              active
                                ? "border-accent bg-accent text-[var(--color-accent-ink)]"
                                : "border-line-strong text-transparent",
                            )}
                          >
                            <svg
                              viewBox="0 0 24 24"
                              className="h-2.5 w-2.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={3}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden
                            >
                              <path d="m5 12 5 5L20 7" />
                            </svg>
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
                          {item.note}
                        </span>
                        <span className="mt-1.5 block font-mono text-[10px] text-muted">
                          .{item.ext}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {hasOptions ? (
                <div className="mt-4 grid gap-4 rounded-xl border border-line bg-bg p-4 sm:grid-cols-2">
                  {kind === "audio" && target === "mp3" ? (
                    <Field label="MP3 bitrate" hint="higher sounds better">
                      <Segmented
                        label="MP3 bitrate"
                        value={String(bitrate)}
                        onChange={(value) => setBitrate(Number(value))}
                        options={[
                          { value: "128", label: "128 kbps" },
                          { value: "192", label: "192 kbps" },
                          { value: "320", label: "320 kbps" },
                        ]}
                        className="mt-1"
                      />
                    </Field>
                  ) : null}

                  {kind === "image" ? (
                    <Field label="Max width" hint="0 = original">
                      <input
                        type="number"
                        className="field mt-1"
                        min={0}
                        step={100}
                        value={maxWidth}
                        disabled={busy}
                        onChange={(event) => setMaxWidth(Math.max(0, Number(event.target.value)))}
                      />
                    </Field>
                  ) : null}

                  {needsQuality ? (
                    <Slider
                      label="Quality"
                      value={quality}
                      min={0.3}
                      max={1}
                      step={0.05}
                      onChange={setQuality}
                      display={`${Math.round(quality * 100)}%`}
                    />
                  ) : null}

                  {kind === "video" ? (
                    <>
                      <Slider
                        label="Frame rate"
                        value={fps}
                        min={5}
                        max={20}
                        onChange={setFps}
                        display={`${fps} fps`}
                      />
                      <Slider
                        label="Width"
                        value={width}
                        min={240}
                        max={800}
                        step={40}
                        onChange={setWidth}
                        display={`${width} px`}
                      />
                    </>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] text-muted">
                  Runs in your browser. Your file is not uploaded.
                </p>
                <button
                  type="button"
                  className="btn btn-primary w-full sm:w-auto sm:min-w-[11rem]"
                  onClick={() => void convert()}
                  disabled={busy || !target}
                >
                  {busy ? "Converting…" : chosen ? `Convert to ${chosen.label}` : "Convert"}
                </button>
              </div>

              {busy ? (
                <div className="mt-4">
                  <div className="flex items-center justify-between font-mono text-[10px] text-muted">
                    <span>working</span>
                    <span>{percent}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-sunken)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-200"
                      style={{ width: `${Math.max(4, percent)}%` }}
                    />
                  </div>
                </div>
              ) : null}

              {result ? (
                <div className="mt-4 overflow-hidden rounded-xl border border-line bg-bg">
                  {previewUrl ? (
                    <div className="grid place-items-center bg-[var(--color-sunken)] p-3">
                      {kind === "audio" ? (
                        <audio controls src={previewUrl} className="w-full max-w-md" />
                      ) : null}
                      {kind === "image" || kind === "video" || kind === "pdf" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={previewUrl}
                          alt="Preview of the converted file"
                          className="max-h-64 rounded-lg object-contain"
                        />
                      ) : null}
                    </div>
                  ) : null}
                  {textPreview ? (
                    <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words border-b border-line p-3 font-mono text-[11px] leading-relaxed text-ink/90">
                      {textPreview}
                    </pre>
                  ) : null}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-ink">{result.name}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted">
                        {result.detail} · {formatBytes(result.blob.size)}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary px-4 py-1.5 text-xs"
                      onClick={() => downloadBlob(result.blob, result.name)}
                    >
                      Download
                    </button>
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <div className="mt-4">
              <Note>
                A .{ext || "file"} file already is the best format for this tool, so there is
                nothing to convert. Try another file type.
              </Note>
            </div>
          )}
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
