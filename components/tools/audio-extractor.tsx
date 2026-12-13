"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, Note, Stats } from "@/components/ui";
import {
  audioContext,
  decodeAudioFile,
  formatTime,
  wavBlob,
} from "@/lib/audio/tools";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";
import { VIDEO_ACCEPT } from "@/lib/video/media";

type VideoInfo = {
  name: string;
  size: number;
  duration: number;
  width: number;
  height: number;
};

type Result = { blob: Blob; url: string; duration: number };

export default function AudioExtractor() {
  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoUrlRef = useRef("");
  const resultUrl = useRef("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(
    () => () => {
      if (videoUrlRef.current) URL.revokeObjectURL(videoUrlRef.current);
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
      recorderRef.current?.state !== "inactive" && recorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    },
    [],
  );

  function releaseResult() {
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    resultUrl.current = "";
    setResult(null);
  }

  function load(files: File[]) {
    const next = files[0];
    if (!next) return;
    if (videoUrlRef.current) URL.revokeObjectURL(videoUrlRef.current);
    releaseResult();
    const url = URL.createObjectURL(next);
    videoUrlRef.current = url;
    setVideoUrl(url);
    setFile(next);
    setInfo(null);
    setProgress(0);
    setError("");
  }

  function metadata(event: React.SyntheticEvent<HTMLVideoElement>) {
    const video = event.currentTarget;
    if (!file) return;
    setInfo({
      name: file.name,
      size: file.size,
      duration: video.duration,
      width: video.videoWidth,
      height: video.videoHeight,
    });
  }

  async function extract() {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    setProgress(0);
    releaseResult();

    try {
      const decoded = await decodeAudioFile(file);
      const blob = wavBlob(decoded);
      const url = URL.createObjectURL(blob);
      resultUrl.current = url;
      setResult({ blob, url, duration: decoded.duration });
      setProgress(100);
      setBusy(false);
      return;
    } catch {
      setProgress(0);
    }

    const video = videoRef.current;
    if (!video) {
      setBusy(false);
      setError("The video could not be read.");
      return;
    }

    try {
      const capture = (
        video as HTMLVideoElement & { captureStream?: () => MediaStream }
      ).captureStream;
      if (!capture) throw new Error("This browser cannot capture audio from a video.");
      if (video.readyState < 1) {
        await new Promise<void>((resolve) => {
          const onReady = () => {
            video.removeEventListener("loadedmetadata", onReady);
            resolve();
          };
          video.addEventListener("loadedmetadata", onReady);
        });
      }
      video.currentTime = 0;
      const stream = capture.call(video);
      const audioTracks = stream.getAudioTracks();
      if (!audioTracks.length) {
        stream.getTracks().forEach((track) => track.stop());
        throw new Error("No audio track detected in this video.");
      }

      streamRef.current = stream;
      const audio = new MediaStream(audioTracks);
      const preferred = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";
      const recorder = preferred
        ? new MediaRecorder(audio, { mimeType: preferred })
        : new MediaRecorder(audio);
      recorderRef.current = recorder;
      const chunks: Blob[] = [];

      const updateProgress = () => {
        if (video.duration) setProgress(Math.min(99, Math.round((video.currentTime / video.duration) * 100)));
      };
      const stop = () => {
        video.removeEventListener("timeupdate", updateProgress);
        if (recorder.state !== "inactive") recorder.stop();
      };

      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        recorderRef.current = null;
        try {
          if (!chunks.length) throw new Error("The video produced no audio.");
          const recorded = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
          const decoded = await audioContext().decodeAudioData(await recorded.arrayBuffer());
          const blob = wavBlob(decoded);
          const url = URL.createObjectURL(blob);
          resultUrl.current = url;
          setResult({ blob, url, duration: decoded.duration });
          setProgress(100);
        } catch (cause) {
          setError(cause instanceof Error ? cause.message : "The audio could not be extracted.");
        } finally {
          setBusy(false);
          video.pause();
        }
      };

      video.addEventListener("timeupdate", updateProgress);
      video.addEventListener("ended", stop, { once: true });
      recorder.start(250);
      await video.play();
    } catch (cause) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      recorderRef.current = null;
      setBusy(false);
      setError(cause instanceof Error ? cause.message : "The audio could not be extracted.");
    }
  }

  function clear() {
    if (busy) return;
    releaseResult();
    if (videoUrlRef.current) URL.revokeObjectURL(videoUrlRef.current);
    videoUrlRef.current = "";
    setVideoUrl("");
    setFile(null);
    setInfo(null);
    setProgress(0);
    setError("");
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={VIDEO_ACCEPT}
        onFiles={load}
        compact={Boolean(file)}
        title="Drop a video or paste here"
        hint="MP4, MOV, WebM"
      />

      {file ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{file.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                {info
                  ? `${formatTime(info.duration)} · ${info.width}×${info.height} · ${formatBytes(info.size)}`
                  : "Reading video…"}
              </p>
            </div>
            <button type="button" className="btn px-2 py-1 text-xs" onClick={clear} disabled={busy}>
              Clear
            </button>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-line bg-black">
            <video
              ref={videoRef}
              src={videoUrl}
              controls={!busy}
              playsInline
              preload="metadata"
              onLoadedMetadata={metadata}
              className="max-h-72 w-full"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="btn btn-primary"
              onClick={extract}
              disabled={busy || !info}
            >
              {busy ? "Extracting…" : "Extract audio"}
            </button>
            {busy ? (
              <div className="flex min-w-48 flex-1 items-center gap-3">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${progress}%` }} />
                </div>
                <span className="font-mono text-[10px] text-muted">{progress}%</span>
              </div>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                WAV
              </span>
            )}
          </div>

          {result ? (
            <div className="mt-5 rounded-xl border border-line bg-bg p-3">
              <audio controls src={result.url} className="w-full" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Stats
                  items={[
                    { label: "length", value: formatTime(result.duration) },
                    { label: "size", value: formatBytes(result.blob.size) },
                  ]}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => downloadBlob(result.blob, `${baseName(file.name)}-audio.wav`)}
                >
                  Download WAV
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
