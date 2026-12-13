"use client";

import { useEffect, useRef, useState } from "react";
import { Note, Stats } from "@/components/ui";
import { formatTime } from "@/lib/audio/tools";
import { downloadBlob, formatBytes } from "@/lib/utils";

type Take = {
  id: number;
  url: string;
  blob: Blob;
  duration: number;
  createdAt: string;
  extension: string;
};

function preferredType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) return "audio/webm;codecs=opus";
  if (MediaRecorder.isTypeSupported("audio/webm")) return "audio/webm";
  if (MediaRecorder.isTypeSupported("audio/mp4")) return "audio/mp4";
  return "";
}

export default function VoiceRecorder() {
  const [recording, setRecording] = useState(false);
  const [paused, setPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [takes, setTakes] = useState<Take[]>([]);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [error, setError] = useState("");

  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const accumulated = useRef(0);
  const segmentStart = useRef(0);
  const timer = useRef<number | null>(null);
  const elapsedRef = useRef(0);
  const analyser = useRef<AnalyserNode | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const frame = useRef(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const takesRef = useRef<Take[]>([]);
  const nextId = useRef(1);

  useEffect(() => {
    takesRef.current = takes;
  }, [takes]);

  useEffect(() => {
    void refreshDevices();
    return () => {
      if (timer.current) window.clearInterval(timer.current);
      cancelAnimationFrame(frame.current);
      const active = recorder.current;
      if (active && active.state !== "inactive") {
        active.ondataavailable = null;
        active.onstop = null;
        active.stop();
      }
      stream.current?.getTracks().forEach((track) => track.stop());
      void audio.current?.close();
      takesRef.current.forEach((take) => URL.revokeObjectURL(take.url));
    };
  }, []);

  async function refreshDevices() {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const list = (await navigator.mediaDevices.enumerateDevices()).filter(
        (device) => device.kind === "audioinput",
      );
      setDevices(list);
      if (!list.some((device) => device.deviceId === deviceId)) {
        setDeviceId(list[0]?.deviceId ?? "");
      }
    } catch {
      setDevices([]);
    }
  }

  function elapsed(): number {
    return accumulated.current + (performance.now() - segmentStart.current) / 1000;
  }

  function startTimer() {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      const value = elapsed();
      elapsedRef.current = value;
      setDuration(value);
    }, 100);
  }

  function drawMeter() {
    const node = analyser.current;
    const element = canvas.current;
    if (!node || !element) return;
    const context = element.getContext("2d");
    if (!context) return;
    const values = new Uint8Array(node.frequencyBinCount);
    node.getByteFrequencyData(values);
    context.clearRect(0, 0, element.width, element.height);
    const count = 48;
    const gap = 3;
    const width = (element.width - gap * (count - 1)) / count;
    for (let index = 0; index < count; index += 1) {
      const value = values[Math.floor((index / count) * values.length)] / 255;
      const height = Math.max(2, value * element.height);
      context.fillStyle = index % 2 ? "#c084fc" : "#a855f7";
      context.fillRect(
        index * (width + gap),
        element.height - height,
        width,
        height,
      );
    }
    frame.current = requestAnimationFrame(drawMeter);
  }

  async function start() {
    if (recording) return;
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("This browser cannot record audio.");
      return;
    }
    let acquired: MediaStream | null = null;
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        audio: deviceId ? { deviceId: { exact: deviceId } } : true,
      });
      acquired = media;
      const type = preferredType();
      const next = type ? new MediaRecorder(media, { mimeType: type }) : new MediaRecorder(media);
      chunks.current = [];
      recorder.current = next;
      stream.current = media;
      accumulated.current = 0;
      segmentStart.current = performance.now();
      elapsedRef.current = 0;
      setDuration(0);
      setRecording(true);
      setPaused(false);

      next.ondataavailable = (event) => {
        if (event.data.size) chunks.current.push(event.data);
      };
      next.onstop = () => {
        media.getTracks().forEach((track) => track.stop());
        stream.current = null;
        if (!chunks.current.length) {
          setError("The recording was empty.");
        } else {
          const blob = new Blob(chunks.current, { type: next.mimeType || "audio/webm" });
          const url = URL.createObjectURL(blob);
          const extension = blob.type.includes("mp4") ? "m4a" : "webm";
          const take: Take = {
            id: nextId.current++,
            url,
            blob,
            duration: Math.max(0.1, elapsedRef.current),
            createdAt: new Date().toLocaleTimeString(),
            extension,
          };
          setTakes((current) => [take, ...current]);
        }
        setRecording(false);
        setPaused(false);
      };

      next.start(200);
      startTimer();
      void refreshDevices();

      if (audio.current) void audio.current.close();
      const context = new AudioContext();
      void context.resume();
      audio.current = context;
      const source = context.createMediaStreamSource(media);
      const node = context.createAnalyser();
      node.fftSize = 256;
      source.connect(node);
      analyser.current = node;
      if (canvas.current) {
        canvas.current.width = 720;
        canvas.current.height = 100;
      }
      cancelAnimationFrame(frame.current);
      drawMeter();
    } catch (cause) {
      acquired?.getTracks().forEach((track) => track.stop());
      setError(
        cause instanceof Error && cause.name === "NotFoundError"
          ? "No microphone was found."
          : "Microphone access was blocked. Allow it in the address bar and try again.",
      );
    }
  }

  function stop() {
    if (!recording) return;
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    elapsedRef.current = elapsed();
    setDuration(elapsedRef.current);
    cancelAnimationFrame(frame.current);
    analyser.current = null;
    void audio.current?.close();
    audio.current = null;
    if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
  }

  function pause() {
    const active = recorder.current;
    if (!active || active.state !== "recording") return;
    accumulated.current += (performance.now() - segmentStart.current) / 1000;
    elapsedRef.current = accumulated.current;
    active.pause();
    setPaused(true);
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    setDuration(accumulated.current);
  }

  function resume() {
    const active = recorder.current;
    if (!active || active.state !== "paused") return;
    segmentStart.current = performance.now();
    active.resume();
    setPaused(false);
    startTimer();
  }

  function remove(take: Take) {
    URL.revokeObjectURL(take.url);
    setTakes((current) => current.filter((item) => item.id !== take.id));
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ink">
            {recording ? (paused ? "Paused" : "Recording") : "Microphone"}
          </p>
          <p className="font-mono text-[11px] text-muted">
            {formatTime(duration)} · {recording ? "live" : "ready"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!recording ? (
            <button type="button" className="btn btn-primary" onClick={() => void start()}>
              Record
            </button>
          ) : (
            <>
              <button type="button" className="btn" onClick={paused ? resume : pause}>
                {paused ? "Resume" : "Pause"}
              </button>
              <button type="button" className="btn" onClick={stop}>
                Stop
              </button>
            </>
          )}
        </div>
      </div>

      {devices.length > 1 ? (
        <div className="mt-4 space-y-1.5">
          <span className="label">Input</span>
          <select
            className="field"
            value={deviceId}
            onChange={(event) => setDeviceId(event.target.value)}
            disabled={recording}
          >
            {devices.map((device, index) => (
              <option key={device.deviceId || index} value={device.deviceId}>
                {device.label || `Microphone ${index + 1}`}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-bg p-2">
        <canvas
          ref={canvas}
          aria-label="Live microphone level"
          className="h-24 w-full"
        />
      </div>

      {takes.length ? (
        <div className="mt-5 space-y-3">
          <span className="label">Takes</span>
          {takes.map((take) => (
            <div key={take.id} className="rounded-xl border border-line bg-bg p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-ink">
                  Take {take.id} · {formatTime(take.duration)}
                </p>
                <p className="font-mono text-[10px] text-muted">
                  {take.createdAt} · {formatBytes(take.blob.size)}
                </p>
              </div>
              <audio controls src={take.url} className="mt-2 w-full" />
              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  className="btn px-2 py-1 text-xs"
                  onClick={() => downloadBlob(take.blob, `recording-${take.id}.${take.extension}`)}
                >
                  Download
                </button>
                <button type="button" className="btn px-2 py-1 text-xs" onClick={() => remove(take)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
          <Stats
            items={[
              { label: "takes", value: `${takes.length}` },
              { label: "latest", value: formatTime(takes[0]?.duration ?? 0) },
            ]}
          />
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
