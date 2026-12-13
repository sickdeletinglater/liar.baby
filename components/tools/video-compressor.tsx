"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Field, Note, Stats } from "@/components/ui";
import { VIDEO_ACCEPT } from "@/lib/video/media";
import {
  VIDEO_QUALITY,
  extensionFor,
  formatTime,
  pickMime,
  targetSize,
} from "@/lib/video/compress";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Info = { width: number; height: number; duration: number };
type Output = { blob: Blob; url: string; extension: string };

const CAPS = [
  { value: "0", label: "Original size" },
  { value: "1080", label: "1080p" },
  { value: "720", label: "720p" },
  { value: "480", label: "480p" },
];

export default function VideoCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [info, setInfo] = useState<Info | null>(null);
  const [quality, setQuality] = useState("balanced");
  const [cap, setCap] = useState("720");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [output, setOutput] = useState<Output | null>(null);
  const [error, setError] = useState("");
  const sourceRef = useRef("");
  const outputRef = useRef("");

  useEffect(
    () => () => {
      if (sourceRef.current) URL.revokeObjectURL(sourceRef.current);
      if (outputRef.current) URL.revokeObjectURL(outputRef.current);
    },
    [],
  );

  function clearOutput() {
    if (outputRef.current) URL.revokeObjectURL(outputRef.current);
    outputRef.current = "";
    setOutput(null);
  }

  function addFile(files: File[]) {
    const next = files[0];
    if (!next || busy) return;
    setError("");
    clearOutput();
    if (sourceRef.current) URL.revokeObjectURL(sourceRef.current);
    const url = URL.createObjectURL(next);
    sourceRef.current = url;
    setSourceUrl(url);
    setFile(next);
    setInfo(null);
    setProgress(0);
  }

  function reset() {
    if (busy) return;
    clearOutput();
    if (sourceRef.current) URL.revokeObjectURL(sourceRef.current);
    sourceRef.current = "";
    setSourceUrl("");
    setFile(null);
    setInfo(null);
    setProgress(0);
    setError("");
  }

  async function compress() {
    if (!file || !sourceUrl || !info || busy) return;
    const mime = pickMime();
    if (!mime) {
      setError("This browser cannot record video. Try Chrome, Edge or Firefox.");
      return;
    }

    const selected = VIDEO_QUALITY.find((entry) => entry.id === quality) ?? VIDEO_QUALITY[1];
    const max = cap === "0" ? 0 : Number(cap);
    const size = targetSize(info.width, info.height, max);
    if (size.width < 2 || size.height < 2) {
      setError("The selected video has no usable video dimensions.");
      return;
    }

    setBusy(true);
    setProgress(0);
    setError("");
    clearOutput();

    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext("2d");
    if (!context) {
      setError("Canvas is not available in this browser.");
      setBusy(false);
      return;
    }

    const encoder = document.createElement("video");
    encoder.src = sourceUrl;
    encoder.playsInline = true;
    encoder.preload = "auto";
    encoder.style.display = "none";
    document.body.appendChild(encoder);

    let recorder: MediaRecorder | null = null;
    let audio: AudioContext | null = null;
    let stream: MediaStream | null = null;
    let frame = 0;
    let timer = 0;

    try {
      await new Promise<void>((resolve, reject) => {
        encoder.onloadedmetadata = () => resolve();
        encoder.onerror = () => reject(new Error("This video cannot be decoded in this browser."));
        encoder.load();
      });

      stream = canvas.captureStream(30);
      try {
        const contextAudio = new AudioContext();
        audio = contextAudio;
        await contextAudio.resume();
        const sourceNode = contextAudio.createMediaElementSource(encoder);
        const destination = contextAudio.createMediaStreamDestination();
        sourceNode.connect(destination);
        const audioTrack = destination.stream.getAudioTracks()[0];
        if (audioTrack) stream.addTrack(audioTrack);
      } catch {
        if (audio) await audio.close();
        audio = null;
      }

      const options: MediaRecorderOptions = {
        mimeType: mime,
        videoBitsPerSecond: selected.bitrate,
        audioBitsPerSecond: 128_000,
      };
      recorder = new MediaRecorder(stream, options);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      const stopped = new Promise<void>((resolve, reject) => {
        if (!recorder) return reject(new Error("The recorder did not start."));
        recorder.onstop = () => resolve();
        recorder.onerror = () => reject(new Error("The video recorder failed."));
      });

      recorder.start(500);
      encoder.currentTime = 0;
      await encoder.play();

      const draw = () => {
        if (encoder.paused || encoder.ended) return;
        context.drawImage(encoder, 0, 0, canvas.width, canvas.height);
        frame = requestAnimationFrame(draw);
      };
      draw();

      const finish = new Promise<void>((resolve) => {
        encoder.onended = () => resolve();
        encoder.onerror = () => resolve();
      });
      timer = window.setInterval(() => {
        if (encoder.duration > 0) {
          setProgress(Math.min(100, Math.round((encoder.currentTime / encoder.duration) * 100)));
        }
      }, 200);

      await finish;
      window.clearInterval(timer);
      cancelAnimationFrame(frame);
      if (recorder.state !== "inactive") recorder.stop();
      await stopped;

      const blob = new Blob(chunks, { type: mime.split(";")[0] });
      if (!blob.size) throw new Error("The compressed file came out empty.");
      const url = URL.createObjectURL(blob);
      outputRef.current = url;
      setOutput({ blob, url, extension: extensionFor(mime) });
      setProgress(100);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The video could not be compressed.");
    } finally {
      window.clearInterval(timer);
      cancelAnimationFrame(frame);
      if (recorder && recorder.state !== "inactive") recorder.stop();
      stream?.getTracks().forEach((track) => track.stop());
      if (audio) await audio.close();
      encoder.pause();
      encoder.removeAttribute("src");
      encoder.load();
      encoder.remove();
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={VIDEO_ACCEPT}
        onFiles={addFile}
        compact={Boolean(file)}
        title="Drop a video or paste here"
        hint="MP4, WebM, MOV, M4V"
      />

      {file && sourceUrl ? (
        <>
          <div className="mt-4 overflow-hidden rounded-xl border border-line bg-black">
            <video
              src={sourceUrl}
              controls
              playsInline
              preload="metadata"
              className="max-h-[320px] w-full"
              onLoadedMetadata={(event) => {
                const video = event.currentTarget;
                setInfo({
                  width: video.videoWidth,
                  height: video.videoHeight,
                  duration: Number.isFinite(video.duration) ? video.duration : 0,
                });
              }}
              onError={() => setError("This video cannot be played in this browser.")}
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Resolution">
              <select
                className="field"
                value={cap}
                onChange={(event) => setCap(event.target.value)}
                aria-label="Resolution"
              >
                {CAPS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Quality">
              <select
                className="field"
                value={quality}
                onChange={(event) => setQuality(event.target.value)}
                aria-label="Quality"
              >
                {VIDEO_QUALITY.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || !info}
              onClick={() => void compress()}
            >
              {busy ? `Compressing… ${progress}%` : "Compress video"}
            </button>
            <button type="button" className="btn" onClick={reset} disabled={busy}>
              Clear
            </button>
            <Stats
              items={[
                { label: "source", value: formatBytes(file.size) },
                { label: "time", value: info ? formatTime(info.duration) : "—" },
                {
                  label: "size",
                  value: info ? `${info.width}×${info.height}` : "—",
                },
              ]}
            />
          </div>

          {busy ? (
            <div className="mt-4 h-1 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-accent transition-[width]"
                style={{ width: `${Math.max(2, progress)}%` }}
              />
            </div>
          ) : null}

          {output ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <video src={output.url} controls playsInline className="max-h-[320px] w-full rounded-lg" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats
                  items={[
                    { label: "new", value: formatBytes(output.blob.size) },
                    {
                      label: "saved",
                      value: `${Math.round((1 - output.blob.size / file.size) * 100)}%`,
                    },
                    { label: "format", value: output.extension.toUpperCase() },
                  ]}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    downloadBlob(
                      output.blob,
                      `${baseName(file.name)}-compressed.${output.extension}`,
                    )
                  }
                >
                  Download
                </button>
              </div>
            </div>
          ) : null}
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
