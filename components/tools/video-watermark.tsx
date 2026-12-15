"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DropZone,
  Field,
  Note,
  Segmented,
  Slider,
  Stats,
} from "@/components/ui";
import { baseName, cn, downloadBlob, formatBytes } from "@/lib/utils";
import { VIDEO_ACCEPT, formatClock } from "@/lib/video/media";
import { recordCanvasClip } from "@/lib/video/record";
import { useVideoSource } from "@/lib/video/source";
import {
  anchorLabels,
  drawFrameContain,
  drawMark,
  hasMark,
  markAnchors,
  type MarkAnchor,
  type MarkSpec,
} from "@/lib/video/mark";

type Output = { url: string; blob: Blob };
type Kind = "text" | "image";

const kinds: { value: Kind; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "image", label: "Logo" },
];

const MAX_EDGE = 1920;

export default function VideoWatermark() {
  const { source, meta, videoRef, load, clear: clearSource, readMeta } = useVideoSource();
  const [kind, setKind] = useState<Kind>("text");
  const [text, setText] = useState("example.com");
  const [colour, setColour] = useState("#ffffff");
  const [size, setSize] = useState(6);
  const [opacity, setOpacity] = useState(70);
  const [margin, setMargin] = useState(4);
  const [rotation, setRotation] = useState(0);
  const [anchor, setAnchor] = useState<MarkAnchor>("br");
  const [stamp, setStamp] = useState<{ name: string; width: number; height: number } | null>(null);
  const [output, setOutput] = useState<Output | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const preview = useRef<HTMLCanvasElement>(null);
  const stampBitmap = useRef<ImageBitmap | null>(null);
  const outputUrl = useRef("");

  useEffect(
    () => () => {
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
      stampBitmap.current?.close();
      stampBitmap.current = null;
    },
    [],
  );

  const spec: MarkSpec = {
    kind,
    text,
    colour,
    size,
    opacity: opacity / 100,
    margin,
    rotation,
    anchor,
    stamp: stampBitmap.current,
  };

  const drawPreview = useCallback(() => {
    const video = videoRef.current;
    const canvas = preview.current;
    if (!video || !canvas) return;
    const width = video.videoWidth;
    const height = video.videoHeight;
    if (!width || !height) return;

    const scale = Math.min(1, 720 / Math.max(width, height));
    const canvasWidth = Math.max(2, Math.round(width * scale));
    const canvasHeight = Math.max(2, Math.round(height * scale));
    if (canvas.width !== canvasWidth) canvas.width = canvasWidth;
    if (canvas.height !== canvasHeight) canvas.height = canvasHeight;
    const context = canvas.getContext("2d");
    if (!context) return;

    context.fillStyle = "#000000";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    drawMark(
      context,
      { x: 0, y: 0, width: canvas.width, height: canvas.height },
      {
        kind,
        text,
        colour,
        size,
        opacity: opacity / 100,
        margin,
        rotation,
        anchor,
        stamp: stampBitmap.current,
      },
    );
  }, [videoRef, kind, text, colour, size, opacity, margin, rotation, anchor, stamp]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !source) return;
    let raf = 0;

    const loop = () => {
      drawPreview();
      raf = window.requestAnimationFrame(loop);
    };
    const onPlay = () => {
      window.cancelAnimationFrame(raf);
      loop();
    };
    const onPause = () => {
      window.cancelAnimationFrame(raf);
      drawPreview();
    };

    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("seeked", drawPreview);
    video.addEventListener("loadeddata", drawPreview);
    drawPreview();

    return () => {
      window.cancelAnimationFrame(raf);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("seeked", drawPreview);
      video.removeEventListener("loadeddata", drawPreview);
    };
  }, [source, drawPreview, videoRef]);

  function clearOutput() {
    if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    outputUrl.current = "";
    setOutput(null);
    setProgress(0);
  }

  function clear() {
    clearOutput();
    clearSource();
    stampBitmap.current?.close();
    stampBitmap.current = null;
    setStamp(null);
    setError("");
    setBusy(false);
  }

  function addFile(files: File[]) {
    if (!files[0]) return;
    clearOutput();
    load(files);
    setError("");
  }

  async function addLogo(files: File[]) {
    const file = files[0];
    if (!file) return;
    clearOutput();
    try {
      const bitmap = await createImageBitmap(file);
      stampBitmap.current?.close();
      stampBitmap.current = bitmap;
      setStamp({ name: file.name, width: bitmap.width, height: bitmap.height });
      setKind("image");
      setError("");
    } catch {
      setError("The logo could not be read. Use a PNG or another image file.");
    }
  }

  function clearLogo() {
    stampBitmap.current?.close();
    stampBitmap.current = null;
    setStamp(null);
    if (kind === "image") setKind("text");
  }

  const width = meta ? Math.min(MAX_EDGE, Math.round(meta.width / 2) * 2) : 0;
  const height = meta
    ? Math.max(2, Math.round((width * meta.height) / Math.max(1, meta.width) / 2) * 2)
    : 0;

  async function exportVideo() {
    const video = videoRef.current;
    if (!video || !meta || !source || busy || !width || !height) return;
    if (!hasMark(spec)) {
      setError("Add some text or a logo first.");
      return;
    }
    setBusy(true);
    setError("");
    setProgress(0);
    clearOutput();
    try {
      const blob = await recordCanvasClip({
        video,
        start: 0,
        end: meta.duration,
        audio: true,
        width,
        height,
        onProgress: setProgress,
        draw: (context, frame, canvasWidth, canvasHeight) => {
          drawFrameContain(context, frame, canvasWidth, canvasHeight);
          drawMark(context, { x: 0, y: 0, width: canvasWidth, height: canvasHeight }, spec);
        },
      });
      const url = URL.createObjectURL(blob);
      outputUrl.current = url;
      setOutput({ url, blob });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "The video could not be exported.",
      );
    } finally {
      setBusy(false);
    }
  }

  const markReady = hasMark(spec);

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={VIDEO_ACCEPT}
        onFiles={addFile}
        compact={Boolean(source)}
        title="Drop a video or paste here"
        hint="MP4, WebM, MOV"
      />

      {source ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{source.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                {formatBytes(source.size)}
                {meta ? ` · ${formatClock(meta.duration)} · ${meta.width}×${meta.height}` : ""}
              </p>
            </div>
            <button type="button" className="btn px-2 py-1 text-xs" onClick={clear}>
              Clear
            </button>
          </div>

          <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_300px]">
            <div className="flex min-h-72 flex-col gap-2">
              <div className="flex flex-1 items-center justify-center overflow-hidden rounded-xl border border-line bg-black p-2">
                <canvas
                  ref={preview}
                  aria-label="Video with watermark preview"
                  className="max-h-[340px] w-auto max-w-full rounded object-contain"
                />
              </div>
              <div className="overflow-hidden rounded-xl border border-line bg-black">
                <video
                  ref={videoRef}
                  src={source.url}
                  controls
                  playsInline
                  aria-label="Source video"
                  className="max-h-[240px] w-full object-contain"
                  onLoadedMetadata={(event) => {
                    readMeta(event.currentTarget);
                    drawPreview();
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="space-y-2">
                <span className="label">Mark</span>
                <Segmented label="Mark type" value={kind} onChange={setKind} options={kinds} />
              </div>

              {kind === "text" ? (
                <>
                  <Field label="Text" hint="one line">
                    <input
                      className="field"
                      value={text}
                      maxLength={60}
                      onChange={(event) => {
                        setText(event.target.value);
                        clearOutput();
                      }}
                    />
                  </Field>
                  <Field label="Colour">
                    <input
                      type="color"
                      className="h-10 w-full cursor-pointer rounded-lg border border-line bg-bg p-1"
                      value={colour}
                      onChange={(event) => {
                        setColour(event.target.value);
                        clearOutput();
                      }}
                    />
                  </Field>
                  <Slider
                    label="Text height"
                    value={size}
                    min={2}
                    max={25}
                    onChange={(value) => {
                      setSize(value);
                      clearOutput();
                    }}
                    display={`${size}%`}
                  />
                </>
              ) : (
                <>
                  <DropZone
                    accept="image/*"
                    onFiles={(files) => void addLogo(files)}
                    compact
                    title={stamp ? "Replace logo" : "Drop a PNG logo"}
                    hint="PNG with transparency works best"
                  />
                  {stamp ? (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-line bg-bg px-3 py-2 text-xs text-muted">
                      <span className="truncate">{stamp.name}</span>
                      <button
                        type="button"
                        className="btn px-2 py-1 text-[11px]"
                        onClick={() => {
                          clearLogo();
                          clearOutput();
                        }}
                      >
                        Clear
                      </button>
                    </div>
                  ) : null}
                  <Slider
                    label="Logo width"
                    value={size}
                    min={2}
                    max={60}
                    onChange={(value) => {
                      setSize(value);
                      clearOutput();
                    }}
                    display={`${size}%`}
                  />
                </>
              )}

              <Slider
                label="Opacity"
                value={opacity}
                min={5}
                max={100}
                onChange={(value) => {
                  setOpacity(value);
                  clearOutput();
                }}
                display={`${opacity}%`}
              />
              <Slider
                label="Margin"
                value={margin}
                min={0}
                max={20}
                onChange={(value) => {
                  setMargin(value);
                  clearOutput();
                }}
                display={`${margin}%`}
              />
              <Slider
                label="Rotation"
                value={rotation}
                min={-45}
                max={45}
                onChange={(value) => {
                  setRotation(value);
                  clearOutput();
                }}
                display={`${rotation}°`}
              />

              <div className="space-y-2">
                <span className="label">Position</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {markAnchors.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={cn(
                        "btn px-1 py-2 text-[10px]",
                        anchor === item && "border-accent/60 bg-accent/15 text-ink",
                      )}
                      aria-label={anchorLabels[item]}
                      aria-pressed={anchor === item}
                      onClick={() => {
                        setAnchor(item);
                        clearOutput();
                      }}
                    >
                      {anchorLabels[item]}
                    </button>
                  ))}
                </div>
              </div>

              <Stats
                items={[
                  { label: "output", value: width && height ? `${width}×${height}` : "—" },
                  { label: "length", value: meta ? formatClock(meta.duration) : "—" },
                ]}
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "mark", value: markReady ? anchorLabels[anchor] : "none" },
                { label: "progress", value: busy ? formatClock(progress) : "—" },
              ]}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void exportVideo()}
              disabled={!meta || busy || !markReady}
            >
              {busy ? "Recording…" : "Export video"}
            </button>
          </div>

          {output ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <video
                src={output.url}
                controls
                playsInline
                aria-label="Watermarked video preview"
                className="max-h-[320px] w-full rounded-lg bg-black object-contain"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats items={[{ label: "file", value: formatBytes(output.blob.size) }]} />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    downloadBlob(output.blob, `${baseName(source.name)}-watermarked.webm`)
                  }
                >
                  Download
                </button>
              </div>
            </div>
          ) : null}

          <div className="mt-4 space-y-1.5 text-xs leading-relaxed text-muted">
            <p>
              The export is a re-encode and runs in real time. A three minute video takes about
              three minutes and saves as WebM.
            </p>
            <p>Nothing is uploaded. The video and the mark stay in this tab.</p>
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
