"use client";

import { useEffect, useRef, useState } from "react";
import { CopyButton, DropZone, Field, Note, Stats } from "@/components/ui";
import { looksLikeSvg, optimiseSvg, type OptimiseResult } from "@/lib/image/svg";
import { downloadBlob, formatBytes } from "@/lib/utils";

const ACCEPT = ".svg,image/svg+xml";

export default function SvgOptimiser() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [stats, setStats] = useState<OptimiseResult | null>(null);
  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const previewUrl = useRef("");

  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    },
    [],
  );

  function clearPreview() {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = "";
    setPreview("");
  }

  function optimiseText(value: string) {
    setBusy(true);
    setError("");
    try {
      if (!value.trim()) throw new Error("Paste an SVG document first.");
      if (!looksLikeSvg(value)) throw new Error("The input does not look like an SVG document.");
      const result = optimiseSvg(value);
      setOutput(result.data);
      setStats(result);
      clearPreview();
      const url = URL.createObjectURL(new Blob([result.data], { type: "image/svg+xml" }));
      previewUrl.current = url;
      setPreview(url);
    } catch (cause) {
      setOutput("");
      setStats(null);
      clearPreview();
      setError(cause instanceof Error ? cause.message : "The SVG could not be optimised.");
    } finally {
      setBusy(false);
    }
  }

  function changeInput(value: string) {
    setInput(value);
    if (output) {
      setOutput("");
      setStats(null);
      clearPreview();
    }
  }

  function readFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      setFileName(file.name);
      setInput(reader.result);
      optimiseText(reader.result);
    };
    reader.readAsText(file);
  }

  function reset() {
    setInput("");
    setOutput("");
    setStats(null);
    setFileName("");
    setError("");
    clearPreview();
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={ACCEPT}
        onFiles={(files) => {
          const file = files[0];
          if (file) readFile(file);
        }}
        compact={Boolean(input)}
        title="Drop an SVG or paste here"
        hint="SVG"
      />

      <div className="mt-5">
        <Field label="SVG source" hint={fileName || "Paste or edit"}>
          <textarea
            className="field h-40 resize-y font-mono text-xs"
            value={input}
            onChange={(event) => changeInput(event.target.value)}
            placeholder={'<svg xmlns="http://www.w3.org/2000/svg" …>'}
          />
        </Field>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary"
          disabled={busy || !input.trim()}
          onClick={() => optimiseText(input)}
        >
          {busy ? "Optimising…" : "Optimise SVG"}
        </button>
        <button type="button" className="btn" onClick={reset} disabled={busy}>
          Clear
        </button>
      </div>

      {stats ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_240px]">
          <div className="checker flex min-h-64 items-center justify-center overflow-hidden rounded-lg border border-line p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Optimised SVG preview"
              className="max-h-[360px] max-w-full object-contain"
            />
          </div>
          <div className="space-y-4">
            <Stats
              items={[
                { label: "before", value: formatBytes(stats.before) },
                { label: "after", value: formatBytes(stats.after) },
                { label: "saved", value: `${stats.percent}%` },
              ]}
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  downloadBlob(
                    new Blob([output], { type: "image/svg+xml" }),
                    fileName || "optimised.svg",
                  )
                }
              >
                Download SVG
              </button>
              <CopyButton value={output} />
            </div>
          </div>
        </div>
      ) : null}

      {output ? (
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="label">Output</span>
            <span className="font-mono text-[10px] text-muted">{formatBytes(new Blob([output]).size)}</span>
          </div>
          <pre className="max-h-64 overflow-auto rounded-xl border border-line bg-bg p-3 font-mono text-[11px] leading-relaxed text-ink/90 whitespace-pre-wrap">
            {output}
          </pre>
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
