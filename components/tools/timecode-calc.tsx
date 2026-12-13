"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import {
  blank,
  clock,
  format,
  parts,
  parse,
  rates,
  seconds,
  type ParseResult,
  type Rate,
} from "@/lib/video/timecode";

type Operation = "add" | "subtract";

function errorText(parsed: ParseResult, rate: Rate): string {
  if (parsed.ok) return "";
  const error = parsed.error;
  if (error.kind === "empty") return "Enter a timecode.";
  if (error.kind === "too-many") return "Use up to four fields: HH:MM:SS:FF.";
  if (error.kind === "not-numeric") return "Use numbers and colons only.";
  if (error.kind === "frame-range") return `Frames must be 00–${String(error.max).padStart(2, "0")} at ${rate.label}.`;
  if (error.kind === "seconds-range") return "Seconds must be 00–59.";
  return "Minutes must be 00–59.";
}

export default function TimecodeCalc() {
  const [a, setA] = useState("01:00:00:00");
  const [b, setB] = useState("00:00:10:00");
  const [rateIndex, setRateIndex] = useState(4);
  const [operation, setOperation] = useState<Operation>("add");

  const rate = rates[rateIndex]!;
  const parsedA = useMemo(() => parse(a, rate), [a, rate]);
  const parsedB = useMemo(() => parse(b, rate), [b, rate]);

  const aFrames = parsedA.ok ? parsedA.frames : null;
  const bFrames = b.trim() === "" ? 0 : parsedB.ok ? parsedB.frames : null;
  const resultFrames =
    aFrames !== null && bFrames !== null
      ? operation === "add"
        ? aFrames + bFrames
        : aFrames - bFrames
      : null;
  const result =
    resultFrames === null ? "" : format(parts(resultFrames, rate), rate);
  const realTime =
    resultFrames === null ? "—" : clock(seconds(resultFrames, rate));

  const problem =
    a.trim() && !parsedA.ok
      ? errorText(parsedA, rate)
      : b.trim() && !parsedB.ok
        ? errorText(parsedB, rate)
        : "";

  return (
    <div className="card space-y-5 p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Timecode A" hint="HH:MM:SS:FF">
          <input
            className="field font-mono"
            value={a}
            onChange={(event) => setA(event.target.value)}
            aria-label="Timecode A"
            placeholder="00:00:00:00"
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
        <Field label="Timecode B" hint="Optional">
          <input
            className="field font-mono"
            value={b}
            onChange={(event) => setB(event.target.value)}
            aria-label="Timecode B"
            placeholder="00:00:00:00"
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Frame rate" hint={rate.drop ? "Drop-frame" : "Non-drop"}>
          <select
            className="field"
            value={rateIndex}
            onChange={(event) => setRateIndex(Number(event.target.value))}
            aria-label="Frame rate"
          >
            {rates.map((option, index) => (
              <option key={option.id} value={index}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Operation">
          <Segmented
            label="Operation"
            value={operation}
            onChange={setOperation}
            options={[
              { value: "add", label: "Add" },
              { value: "subtract", label: "Subtract" },
            ]}
          />
        </Field>
      </div>

      <div className="rounded-2xl border border-line bg-bg p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="label">Result</span>
          <CopyButton value={result} label="Copy timecode" />
        </div>
        <p className="mt-2 font-mono text-2xl text-ink">{result || blank(rate)}</p>
        <div className="mt-3">
          <Stats
            items={[
              {
                label: "frames",
                value: resultFrames === null ? "—" : resultFrames.toLocaleString("en"),
              },
              { label: "real time", value: realTime },
            ]}
          />
        </div>
      </div>

      {problem ? <Note>{problem}</Note> : null}
      {parsedA.ok && parsedA.snappedFrom ? (
        <p className="rounded-xl border border-line bg-bg px-3 py-2 text-xs leading-relaxed text-muted">
          Drop-frame skipped {parsedA.snappedFrom} and snapped to {format(parsedA.parts, rate)}.
        </p>
      ) : null}

    </div>
  );
}
