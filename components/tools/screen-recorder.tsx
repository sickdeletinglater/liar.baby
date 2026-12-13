"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Note, Stats } from "@/components/ui";
import { downloadBlob, formatBytes } from "@/lib/utils";
import { chooseVideoMime, formatClock } from "@/lib/video/media";

type Take = { url: string; blob: Blob; size: number };

export default function ScreenRecorder() {
  const [live, setLive] = useState<MediaStream | null>(null);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [take, setTake] = useState<Take | null>(null);
  const [mic, setMic] = useState(false);
  const [error, setError] = useState("");

  const previewRef = useRef<HTMLVideoElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const displayRef = useRef<MediaStream | null>(null);
  const micRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const timerRef = useRef(0);
  const takeUrlRef = useRef("");

  useEffect(() => {
    const preview = previewRef.current;
    if (preview && live) preview.srcObject = live;
  }, [live]);

  useEffect(
    () => () => {
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") recorder.stop();
      stopTracks();
      if (takeUrlRef.current) URL.revokeObjectURL(takeUrlRef.current);
    },
    [],
  );

  function stopTracks() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = 0;
    }
    for (const track of displayRef.current?.getTracks() ?? []) track.stop();
    for (const track of micRef.current?.getTracks() ?? []) track.stop();
    displayRef.current = null;
    micRef.current = null;
    if (audioContextRef.current) {
      void audioContextRef.current.close();
      audioContextRef.current = null;
    }
  }

  async function start() {
    setError("");
    setTake(null);
    if (takeUrlRef.current) {
      URL.revokeObjectURL(takeUrlRef.current);
      takeUrlRef.current = "";
    }
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setError("This browser cannot record a screen.");
      return;
    }
    if (typeof MediaRecorder === "undefined") {
      setError("This browser cannot record video.");
      return;
    }

    try {
      const display = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 30 } },
        audio: true,
      });
      displayRef.current = display;

      let audioTracks = display.getAudioTracks();
      if (mic) {
        const microphone = await navigator.mediaDevices.getUserMedia({ audio: true });
        micRef.current = microphone;
        const context = new AudioContext();
        audioContextRef.current = context;
        await context.resume();
        const destination = context.createMediaStreamDestination();
        if (audioTracks.length) {
          context.createMediaStreamSource(new MediaStream(audioTracks)).connect(destination);
        }
        context.createMediaStreamSource(microphone).connect(destination);
        audioTracks = destination.stream.getAudioTracks();
      }

      const combined = new MediaStream([...display.getVideoTracks(), ...audioTracks]);
      setLive(combined);
      const mime = chooseVideoMime(audioTracks.length > 0);
      const recorder = mime
        ? new MediaRecorder(combined, { mimeType: mime })
        : new MediaRecorder(combined);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onerror = () => {
        setError("The screen recording stopped before it was saved.");
        setRecording(false);
        setLive(null);
        stopTracks();
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "video/webm",
        });
        if (blob.size > 0) {
          const url = URL.createObjectURL(blob);
          if (takeUrlRef.current) URL.revokeObjectURL(takeUrlRef.current);
          takeUrlRef.current = url;
          setTake({ url, blob, size: blob.size });
        }
        setRecording(false);
        setLive(null);
        stopTracks();
        recorderRef.current = null;
      };

      display.getVideoTracks()[0]?.addEventListener("ended", () => {
        if (recorder.state !== "inactive") recorder.stop();
      });

      recorder.start(500);
      setRecording(true);
      setElapsed(0);
      const started = Date.now();
      timerRef.current = window.setInterval(() => {
        setElapsed((Date.now() - started) / 1000);
      }, 250);
    } catch {
      stopTracks();
      setLive(null);
      setRecording(false);
      setError("Screen capture was cancelled or blocked.");
    }
  }

  function stop() {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-ink">Record a screen, window or tab</p>
        </div>
        <Check label="Microphone" checked={mic} onChange={setMic} />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void start()}
          disabled={recording}
        >
          {recording ? "Recording…" : "Start recording"}
        </button>
        {recording ? (
          <button type="button" className="btn" onClick={stop}>
            Stop
          </button>
        ) : null}
        <Stats
          items={[
            { label: "length", value: formatClock(elapsed) },
            { label: "status", value: recording ? "live" : take ? "ready" : "idle" },
          ]}
        />
      </div>

      <div className="relative mt-5 flex min-h-72 items-center justify-center overflow-hidden rounded-xl border border-line bg-black">
        {live ? (
          <video
            ref={previewRef}
            muted
            autoPlay
            playsInline
            aria-label="Live screen preview"
            className="max-h-[360px] w-full object-contain"
          />
        ) : take ? (
          <video
            src={take.url}
            controls
            playsInline
            aria-label="Screen recording preview"
            className="max-h-[360px] w-full object-contain"
          />
        ) : (
          <p className="px-6 text-center text-xs text-muted">
            Your capture appears here after you choose a screen.
          </p>
        )}
      </div>

      {take ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Stats
            items={[
              { label: "file", value: formatBytes(take.size) },
              { label: "length", value: formatClock(elapsed) },
            ]}
          />
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => downloadBlob(take.blob, "screen-recording.webm")}
            >
              Download
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                if (takeUrlRef.current) URL.revokeObjectURL(takeUrlRef.current);
                takeUrlRef.current = "";
                setTake(null);
              }}
            >
              Clear
            </button>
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
