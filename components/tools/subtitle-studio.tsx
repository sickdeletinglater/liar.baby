"use client";

import { useMemo, useRef, useState } from "react";
import { DropZone, Note, Segmented, Stats } from "@/components/ui";
import {
  formatTimestamp,
  parseSubtitles,
  writeSrt,
  writeVtt,
  type Cue,
  type SubtitleFormat,
} from "@/lib/text/subtitles";
import { baseName, downloadText } from "@/lib/utils";

type EditableCue = Cue & { id: string };

const ACCEPT = ".srt,.vtt,text/vtt,application/x-subrip,text/plain";
const MIME: Record<SubtitleFormat, string> = {
  srt: "application/x-subrip",
  vtt: "text/vtt",
};

export default function SubtitleStudio() {
  const [cues, setCues] = useState<EditableCue[]>([]);
  const [fileName, setFileName] = useState("");
  const [target, setTarget] = useState<SubtitleFormat>("srt");
  const [shift, setShift] = useState("");
  const [error, setError] = useState("");
  const nextId = useRef(0);

  const newId = () => {
    nextId.current += 1;
    return `cue-${nextId.current}`;
  };

  const duration = useMemo(
    () => (cues.length ? Math.max(...cues.map((cue) => cue.end)) : 0),
    [cues],
  );
  const output = useMemo(() => {
    const sorted = [...cues].sort((left, right) => left.start - right.start);
    if (!sorted.length) return "";
    return target === "srt" ? writeSrt(sorted) : writeVtt(sorted, { kind: "captions" });
  }, [cues, target]);

  async function readFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    try {
      const parsed = parseSubtitles(await file.text());
      if (!parsed.length) {
        setError("No cues were found in this file.");
        return;
      }
      setCues(parsed.map((cue) => ({ ...cue, id: newId() })));
      setFileName(file.name);
    } catch {
      setError("This file could not be read.");
    }
  }

  function addCue() {
    const last = cues.at(-1);
    const start = last ? Math.max(0, last.end) : 0;
    setCues((current) => [...current, { id: newId(), start, end: start + 2000, text: "" }]);
  }

  function updateCue(id: string, patch: Partial<Cue>) {
    setCues((current) =>
      current.map((cue) => (cue.id === id ? { ...cue, ...patch } : cue)),
    );
  }

  function duplicateCue(id: string) {
    setCues((current) => {
      const index = current.findIndex((cue) => cue.id === id);
      if (index < 0) return current;
      const copy = { ...current[index]!, id: newId() };
      return [...current.slice(0, index + 1), copy, ...current.slice(index + 1)];
    });
  }

  function removeCue(id: string) {
    setCues((current) => current.filter((cue) => cue.id !== id));
  }

  function shiftAll() {
    const delta = Math.round(Number(shift) * 1000);
    if (!Number.isFinite(delta) || delta === 0) return;
    setCues((current) =>
      current.map((cue) => {
        const start = Math.max(0, cue.start + delta);
        return { ...cue, start, end: Math.max(start, cue.end + delta) };
      }),
    );
  }

  function download() {
    if (!output) return;
    const name = fileName ? baseName(fileName) : "subtitles";
    downloadText(output, `${name}.${target}`, MIME[target]);
  }

  return (
    <div className="card space-y-5 p-5 sm:p-6">
      <DropZone
        accept={ACCEPT}
        onFiles={readFile}
        compact={Boolean(cues.length)}
        title="Drop an SRT or VTT file or paste here"
        hint="SRT, VTT"
      />

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-primary" onClick={addCue}>
          Add cue
        </button>
        <label className="flex items-center gap-2 text-xs text-muted">
          Shift all
          <input
            className="field w-24"
            type="number"
            step="0.1"
            value={shift}
            onChange={(event) => setShift(event.target.value)}
            aria-label="Shift all cues in seconds"
            placeholder="0"
          />
          s
        </label>
        <button type="button" className="btn" onClick={shiftAll} disabled={!cues.length}>
          Apply shift
        </button>
        {fileName ? <span className="text-xs text-muted">{fileName}</span> : null}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <Stats
          items={[
            { label: "cues", value: String(cues.length) },
            { label: "end", value: duration ? formatTimestamp(duration, ".") : "—" },
          ]}
        />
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
          <button type="button" className="btn btn-primary" onClick={download} disabled={!output}>
            Download {target.toUpperCase()}
          </button>
        </div>
      </div>

      {cues.length ? (
        <div className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
          {cues.map((cue, index) => (
            <div key={cue.id} className="rounded-xl border border-line bg-bg p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="label">Cue {index + 1}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className="btn btn-ghost px-2 py-1 text-xs"
                    onClick={() => duplicateCue(cue.id)}
                    aria-label={`Duplicate cue ${index + 1}`}
                  >
                    Copy
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost px-2 py-1 text-xs"
                    onClick={() => removeCue(cue.id)}
                    aria-label={`Delete cue ${index + 1}`}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="label">Start (s)</span>
                  <input
                    className="field font-mono text-xs"
                    type="number"
                    min="0"
                    step="0.001"
                    value={cue.start / 1000}
                    onChange={(event) =>
                      updateCue(cue.id, {
                        start: Math.max(0, Number(event.target.value) || 0) * 1000,
                      })
                    }
                    aria-label={`Cue ${index + 1} start in seconds`}
                  />
                  <span className="block font-mono text-[10px] text-muted">
                    {formatTimestamp(cue.start, ".")}
                  </span>
                </label>
                <label className="space-y-1">
                  <span className="label">End (s)</span>
                  <input
                    className="field font-mono text-xs"
                    type="number"
                    min="0"
                    step="0.001"
                    value={cue.end / 1000}
                    onChange={(event) =>
                      updateCue(cue.id, {
                        end: Math.max(0, Number(event.target.value) || 0) * 1000,
                      })
                    }
                    aria-label={`Cue ${index + 1} end in seconds`}
                  />
                  <span className="block font-mono text-[10px] text-muted">
                    {formatTimestamp(cue.end, ".")}
                  </span>
                </label>
              </div>

              <textarea
                className="field mt-3 min-h-16 resize-y text-sm"
                value={cue.text}
                onChange={(event) => updateCue(cue.id, { text: event.target.value })}
                aria-label={`Cue ${index + 1} text`}
                placeholder="Subtitle text"
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          Import a subtitle file or add the first cue.
        </div>
      )}

      {error ? <Note>{error}</Note> : null}

    </div>
  );
}
