"use client";

import { useMemo, useState } from "react";
import { CopyButton, DropZone, Field, Note, Segmented, Stats } from "@/components/ui";
import {
  detectFormat,
  formatTimestamp,
  parseSubtitles,
  scaleCues,
  shiftCues,
  writeSrt,
  writeVtt,
  type SubtitleFormat,
} from "@/lib/text/subtitles";
import { baseName, downloadText } from "@/lib/utils";

const ACCEPT = ".srt,.vtt,text/vtt,application/x-subrip,text/plain";
const MIME: Record<SubtitleFormat, string> = {
  srt: "application/x-subrip",
  vtt: "text/vtt",
};

export default function SubtitleConverter() {
  const [input, setInput] = useState("");
  const [fileName, setFileName] = useState("");
  const [target, setTarget] = useState<SubtitleFormat>("vtt");
  const [shift, setShift] = useState("");
  const [scale, setScale] = useState("");
  const [error, setError] = useState("");

  const detected = useMemo(() => detectFormat(input), [input]);
  const cues = useMemo(() => parseSubtitles(input), [input]);

  const adjusted = useMemo(() => {
    const scaleValue = Number(scale);
    const shiftValue = Number(shift);
    let next = cues;
    if (Number.isFinite(scaleValue) && scaleValue > 0) next = scaleCues(next, scaleValue);
    if (Number.isFinite(shiftValue) && shiftValue !== 0) {
      next = shiftCues(next, Math.round(shiftValue * 1000));
    }
    return next;
  }, [cues, scale, shift]);

  const output = useMemo(() => {
    if (!adjusted.length) return "";
    return target === "srt"
      ? writeSrt(adjusted)
      : writeVtt(adjusted, { kind: "captions" });
  }, [adjusted, target]);

  const first = adjusted[0];
  const last = adjusted.at(-1);

  async function loadFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const text = await file.text();
      setInput(text);
      setFileName(file.name);
    } catch {
      setError("This file could not be read as text.");
    }
  }

  return (
    <div className="card space-y-5 p-5 sm:p-6">
      <DropZone
        accept={ACCEPT}
        onFiles={loadFile}
        compact={Boolean(input)}
        title="Drop an SRT or VTT file or paste here"
        hint="SRT, VTT, plain text"
      />

      <div className="flex flex-wrap items-center gap-2">
        <Segmented
          label="Output format"
          value={target}
          onChange={setTarget}
          options={[
            { value: "srt", label: "SRT" },
            { value: "vtt", label: "VTT" },
          ]}
        />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
          {detected ? `Input ${detected.toUpperCase()}` : "Input —"}
        </span>
        {fileName ? <span className="text-xs text-muted">{fileName}</span> : null}
      </div>

      <Field label="Subtitle input" hint={`${cues.length} cue${cues.length === 1 ? "" : "s"}`}>
        <textarea
          className="field min-h-48 resize-y font-mono text-xs leading-relaxed"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          aria-label="Subtitle input"
          placeholder={"1\n00:00:01,000 --> 00:00:03,000\nYour first subtitle"}
          spellCheck={false}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Shift" hint="Seconds, can be negative">
          <input
            className="field"
            type="number"
            step="0.1"
            value={shift}
            onChange={(event) => setShift(event.target.value)}
            aria-label="Shift in seconds"
            placeholder="0"
          />
        </Field>
        <Field label="Speed" hint="1 is unchanged">
          <input
            className="field"
            type="number"
            step="0.001"
            min="0.001"
            value={scale}
            onChange={(event) => setScale(event.target.value)}
            aria-label="Timing scale factor"
            placeholder="1"
          />
        </Field>
      </div>

      <div className="rounded-2xl border border-line bg-bg p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="label">Output</span>
          <div className="flex items-center gap-2">
            <CopyButton value={output} />
            <button
              type="button"
              className="btn btn-primary"
              disabled={!output}
              onClick={() => {
                if (!output) return;
                const name = fileName ? baseName(fileName) : "subtitles";
                downloadText(output, `${name}.${target}`, MIME[target]);
              }}
            >
              Download {target.toUpperCase()}
            </button>
          </div>
        </div>

        {adjusted.length ? (
          <>
            <div className="mt-3">
              <Stats
                items={[
                  { label: "cues", value: String(adjusted.length) },
                  { label: "start", value: formatTimestamp(first!.start, ".") },
                  { label: "end", value: formatTimestamp(last!.end, ".") },
                ]}
              />
            </div>
            <pre
              className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-card p-3 font-mono text-xs leading-relaxed text-ink/90"
              aria-label="Converted output"
            >
              {output}
            </pre>
          </>
        ) : (
          <p className="mt-3 text-sm text-muted">
            {input.trim() ? "No cues were found in this input." : "Your converted subtitles appear here."}
          </p>
        )}
      </div>

      {input.trim() && !cues.length ? (
        <Note>No cues were found. Use SRT or VTT timestamps with an arrow between them.</Note>
      ) : null}
      {error ? <Note>{error}</Note> : null}

    </div>
  );
}
