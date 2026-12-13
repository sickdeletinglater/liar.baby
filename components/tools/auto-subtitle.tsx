"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton, DropZone, Field, Note, Segmented, Stats } from "@/components/ui";
import { transcribeAudio } from "@/lib/text/transcribe";
import {
  formatTimestamp,
  writeSrt,
  writeVtt,
  type Cue,
  type SubtitleFormat,
} from "@/lib/text/subtitles";
import { baseName, downloadText, formatBytes } from "@/lib/utils";

const ACCEPT =
  "audio/*,video/*,.mp3,.wav,.m4a,.mp4,.webm,.mov,.ogg,.oga,.aac,.flac";
const MIME: Record<SubtitleFormat, string> = {
  srt: "application/x-subrip",
  vtt: "text/vtt",
};

const LANGUAGES = [
  { value: "", label: "Auto detect" },
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "pt", label: "Portuguese" },
  { value: "it", label: "Italian" },
  { value: "nl", label: "Dutch" },
  { value: "ja", label: "Japanese" },
  { value: "ko", label: "Korean" },
  { value: "zh", label: "Chinese" },
  { value: "ru", label: "Russian" },
  { value: "ar", label: "Arabic" },
  { value: "hi", label: "Hindi" },
];

function isVideoFile(file: File): boolean {
  return file.type.startsWith("video/") || /\.(mp4|m4v|mov|webm|mkv|avi)$/i.test(file.name);
}

export default function AutoSubtitle() {
  const [file, setFile] = useState<File | null>(null);
  const [mediaUrl, setMediaUrl] = useState("");
  const [language, setLanguage] = useState("");
  const [target, setTarget] = useState<SubtitleFormat>("srt");
  const [cues, setCues] = useState<Cue[]>([]);
  const [duration, setDuration] = useState(0);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<"preparing" | "model" | "audio">("preparing");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!mediaUrl) return;
    return () => URL.revokeObjectURL(mediaUrl);
  }, [mediaUrl]);

  const output = useMemo(() => {
    if (!cues.length) return "";
    return target === "srt" ? writeSrt(cues) : writeVtt(cues, { kind: "captions" });
  }, [cues, target]);

  function addFile(files: File[]) {
    if (busy) return;
    const next = files[0];
    if (!next) return;
    setFile(next);
    setMediaUrl(URL.createObjectURL(next));
    setCues([]);
    setDuration(0);
    setProgress(0);
    setError("");
  }

  async function run() {
    if (!file || busy) return;
    setBusy(true);
    setProgress(0);
    setStage("preparing");
    setCues([]);
    setError("");

    try {
      const result = await transcribeAudio(file, {
        language: language || undefined,
        onProgress: setProgress,
        onStage: setStage,
      });
      setCues(result.cues);
      setDuration(result.duration);
      if (!result.cues.length) setError("No speech was found. Try a clearer recording.");
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "EncodingError") {
        setError("The audio in this file could not be decoded. Try WAV, MP3 or MP4.");
      } else {
        const detail = cause instanceof Error ? cause.message.trim() : "";
        setError(
          detail
            ? `Transcription failed: ${detail}`
            : "Transcription failed. Check the network and try a smaller file.",
        );
      }
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setFile(null);
    setMediaUrl("");
    setCues([]);
    setDuration(0);
    setProgress(0);
    setStage("preparing");
    setError("");
  }

  const progressLabel = busy
    ? stage === "audio"
      ? "Transcribing audio…"
      : "Preparing…"
    : "";

  const stats = [
    { label: "file", value: file ? formatBytes(file.size) : "—" },
    { label: "duration", value: duration ? formatTimestamp(duration * 1000, ".") : "—" },
    { label: "cues", value: String(cues.length) },
  ];

  return (
    <div className="card space-y-5 p-5 sm:p-6">
      <DropZone
        accept={ACCEPT}
        onFiles={addFile}
        compact={Boolean(file)}
        title="Drop an audio or video file or paste here"
        hint="MP3, WAV, M4A, MP4, WebM, MOV"
      />

      {file ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">{file.name}</p>
              <Stats items={stats} />
            </div>
            <button type="button" className="btn" onClick={reset} disabled={busy}>
              Start over
            </button>
          </div>

          {isVideoFile(file) ? (
            <video
              controls
              src={mediaUrl}
              aria-label="Source video"
              className="max-h-64 w-full rounded-xl border border-line bg-black"
            />
          ) : (
            <audio controls src={mediaUrl} aria-label="Source audio" className="w-full" />
          )}

          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <Field label="Spoken language" hint="Auto detect is slower">
              <select
                className="field"
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                aria-label="Spoken language"
                disabled={busy}
              >
                {LANGUAGES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void run()}
              disabled={busy}
            >
              {busy ? progressLabel : "Transcribe"}
            </button>
          </div>

          {busy ? (
            <div className="rounded-xl border border-line bg-bg p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-widest text-accent">
                  {progressLabel}
                </span>
                <span className="font-mono text-[10px] text-muted">
                  {progress > 0 ? `${progress}%` : ""}
                </span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-accent transition-[width]"
                  style={{ width: `${Math.max(2, progress)}%` }}
                />
              </div>
            </div>
          ) : null}

          {cues.length ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="label">Transcript</span>
                <div className="flex flex-wrap items-center gap-2">
                  <Segmented
                    label="Download format"
                    value={target}
                    onChange={setTarget}
                    options={[
                      { value: "srt", label: "SRT" },
                      { value: "vtt", label: "VTT" },
                    ]}
                  />
                  <CopyButton value={output} label="Copy subtitles" />
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!output}
                    onClick={() => {
                      if (!output) return;
                      const name = file.name ? baseName(file.name) : "subtitles";
                      downloadText(output, `${name}.${target}`, MIME[target]);
                    }}
                  >
                    Download {target.toUpperCase()}
                  </button>
                </div>
              </div>

              <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                {cues.map((cue, index) => (
                  <div key={`${cue.start}-${index}`} className="rounded-xl border border-line bg-bg p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="label">Cue {index + 1}</span>
                      <span className="font-mono text-[10px] text-muted">
                        {formatTimestamp(cue.start, ".")} → {formatTimestamp(cue.end, ".")}
                      </span>
                    </div>
                    <textarea
                      className="field mt-2 min-h-14 resize-y text-sm"
                      value={cue.text}
                      onChange={(event) => {
                        const text = event.target.value;
                        setCues((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, text } : item,
                          ),
                        );
                      }}
                      aria-label={`Cue ${index + 1} text`}
                    />
                  </div>
                ))}
              </div>

              <p className="rounded-xl border border-accent/20 bg-accent/[0.06] px-3 py-2 text-xs leading-relaxed text-accent-2">
                Check the text before you publish it.
              </p>
            </div>
          ) : null}
        </>
      ) : null}

      {error ? <Note>{error}</Note> : null}
    </div>
  );
}
