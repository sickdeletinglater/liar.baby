"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Field, Note, Stats } from "@/components/ui";
import { formatClock } from "@/lib/video/media";

type Result = { url: string; blob: Blob; duration: number; extension: string };

function preferredType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const options = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
    "video/mp4",
  ];
  return options.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

function extensionFor(type: string): string {
  return type.includes("mp4") ? "mp4" : "webm";
}

export default function WebcamRecorder() {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [mic, setMic] = useState(true);
  const [ready, setReady] = useState(false);
  const [recording, setRecording] = useState(false);
  const [paused, setPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  const preview = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<number | null>(null);
  const elapsed = useRef(0);
  const startedAt = useRef(0);
  const resultUrl = useRef("");

  useEffect(
    () => () => {
      close();
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    },
    [],
  );

  function clearTimer() {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
  }

  function stopTimer() {
    elapsed.current += (performance.now() - startedAt.current) / 1000;
    setDuration(elapsed.current);
    clearTimer();
  }

  function clearRecording() {
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    resultUrl.current = "";
    setResult(null);
    elapsed.current = 0;
    setDuration(0);
  }

  async function listDevices() {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const found = (await navigator.mediaDevices.enumerateDevices()).filter(
        (device) => device.kind === "videoinput",
      );
      setDevices(found);
      if (!found.some((device) => device.deviceId === deviceId)) {
        setDeviceId(found[0]?.deviceId ?? "");
      }
    } catch {
      setDevices([]);
    }
  }

  function close() {
    const active = recorder.current;
    if (active && active.state !== "inactive") {
      active.ondataavailable = null;
      active.onstop = null;
      active.stop();
    }
    recorder.current = null;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    if (preview.current) preview.current.srcObject = null;
    clearTimer();
    setReady(false);
    setRecording(false);
    setPaused(false);
    elapsed.current = 0;
    startedAt.current = 0;
    setDuration(0);
  }

  async function openCamera(nextDevice = deviceId, nextMic = mic) {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser does not give access to a camera.");
      return;
    }
    close();
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: nextDevice
          ? { deviceId: { exact: nextDevice }, width: { ideal: 1280 }, height: { ideal: 720 } }
          : { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: nextMic,
      });
      stream.current = media;
      if (preview.current) {
        preview.current.srcObject = media;
        preview.current.muted = true;
        await preview.current.play().catch(() => undefined);
      }
      setReady(true);
      await listDevices();
    } catch (cause) {
      const name = cause instanceof DOMException ? cause.name : "";
      setError(
        name === "NotAllowedError"
          ? "Camera or microphone access was blocked. Allow it in the browser and try again."
          : name === "NotFoundError"
            ? "No camera was found. Connect one and try again."
            : "The camera could not be started.",
      );
      close();
    }
  }

  function startTimer() {
    clearTimer();
    startedAt.current = performance.now();
    timer.current = window.setInterval(() => {
      setDuration(elapsed.current + (performance.now() - startedAt.current) / 1000);
    }, 200);
  }

  function record() {
    const media = stream.current;
    if (!media) return;
    clearRecording();
    setError("");
    if (typeof MediaRecorder === "undefined") {
      setError("This browser cannot record video.");
      return;
    }
    const type = preferredType();
    const next = type ? new MediaRecorder(media, { mimeType: type }) : new MediaRecorder(media);
    chunks.current = [];

    next.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.current.push(event.data);
    };

    next.onstop = () => {
      const blob = new Blob(chunks.current, { type: next.mimeType || "video/webm" });
      const url = URL.createObjectURL(blob);
      resultUrl.current = url;
      setResult({
        url,
        blob,
        duration: elapsed.current,
        extension: extensionFor(next.mimeType || "video/webm"),
      });
      setRecording(false);
      setPaused(false);
      clearTimer();
    };

    next.onerror = () => {
      setError("The recorder stopped before the clip was complete.");
      clearTimer();
      setRecording(false);
      setPaused(false);
    };

    next.start(200);
    recorder.current = next;
    elapsed.current = 0;
    setRecording(true);
    setPaused(false);
    startTimer();
  }

  function pause() {
    const active = recorder.current;
    if (!active || active.state !== "recording") return;
    active.pause();
    stopTimer();
    setPaused(true);
  }

  function resume() {
    const active = recorder.current;
    if (!active || active.state !== "paused") return;
    active.resume();
    startedAt.current = performance.now();
    startTimer();
    setPaused(false);
  }

  function stop() {
    const active = recorder.current;
    if (!active || active.state === "inactive") return;
    if (active.state === "recording") stopTimer();
    active.stop();
  }

  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");

  return (
    <div className="card p-5 sm:p-6">
      <div className="overflow-hidden rounded-xl border border-line bg-black">
        <video
          ref={preview}
          playsInline
          muted
          aria-label="Camera preview"
          className="aspect-video w-full object-contain"
        />
      </div>

      {ready ? null : (
        <p className="mt-3 text-xs text-muted">Start the camera to see a preview and record.</p>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Field label="Camera">
          <select
            className="field"
            value={deviceId}
            onChange={(event) => {
              const next = event.target.value;
              setDeviceId(next);
              if (ready && !recording) void openCamera(next, mic);
            }}
            disabled={recording || devices.length === 0}
            aria-label="Camera"
          >
            {devices.length === 0 ? <option value="">Default camera</option> : null}
            {devices.map((device, index) => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.label || `Camera ${index + 1}`}
              </option>
            ))}
          </select>
        </Field>
        <div className="flex flex-wrap items-center gap-3">
          <Check
            label="Record mic"
            checked={mic}
            onChange={(value) => {
              setMic(value);
              if (ready && !recording) void openCamera(deviceId, value);
            }}
          />
          <button type="button" className="btn" onClick={() => (ready ? close() : void openCamera())}>
            {ready ? "Stop camera" : "Start camera"}
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {recording ? (
          <>
            <button type="button" className="btn btn-primary" onClick={paused ? resume : pause}>
              {paused ? "Resume" : "Pause"}
            </button>
            <button type="button" className="btn" onClick={stop}>
              Stop and keep
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-primary" onClick={record} disabled={!ready}>
            Start recording
          </button>
        )}
        <span className="font-mono text-xs text-muted">
          {formatClock(duration)}
          {paused ? " · paused" : recording ? " · recording" : ""}
        </span>
      </div>

      {result ? (
        <div className="mt-5 rounded-xl border border-line bg-bg p-3">
          <video
            src={result.url}
            controls
            playsInline
            aria-label="Recorded clip preview"
            className="max-h-[320px] w-full rounded-lg bg-black object-contain"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "length", value: formatClock(result.duration) },
                { label: "size", value: `${(result.blob.size / 1_048_576).toFixed(1)} MB` },
              ]}
            />
            <a
              className="btn btn-primary"
              href={result.url}
              download={`webcam-${stamp}.${result.extension}`}
            >
              Download
            </a>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
