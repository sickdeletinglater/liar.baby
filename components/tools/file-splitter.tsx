"use client";

import { useState } from "react";
import { DropZone, Field, Note, Stats } from "@/components/ui";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

const MB = 1024 * 1024;

export default function FileSplitter() {
  const [file, setFile] = useState<File | null>(null);
  const [size, setSize] = useState(10);
  const [parts, setParts] = useState<Blob[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function choose(files: File[]) {
    const next = files[0];
    if (!next) return;
    setFile(next);
    setParts([]);
    setError("");
  }

  function reset() {
    setFile(null);
    setParts([]);
    setError("");
  }

  function split() {
    if (!file || busy) return;
    const chunk = Math.max(1, size) * MB;
    if (chunk >= file.size) {
      setError("The part size is bigger than the file. Pick a smaller size.");
      return;
    }
    const list: Blob[] = [];
    for (let start = 0; start < file.size; start += chunk) {
      list.push(file.slice(start, Math.min(start + chunk, file.size)));
    }
    setParts(list);
    setError("");
  }

  function partName(index: number): string {
    if (!file) return "part";
    return `${baseName(file.name)}.part${String(index + 1).padStart(2, "0")}`;
  }

  async function downloadAll() {
    if (!parts.length || busy) return;
    setBusy(true);
    for (let index = 0; index < parts.length; index += 1) {
      downloadBlob(parts[index], partName(index));
      await new Promise((done) => setTimeout(done, 200));
    }
    setBusy(false);
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        onFiles={choose}
        compact={Boolean(file)}
        title="Drop a file to split"
        hint="The file is cut into parts on your device."
      />

      {file ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-bg p-3">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-ink">{file.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">{formatBytes(file.size)}</p>
            </div>
            <button type="button" className="btn btn-ghost px-2.5 py-1 text-xs" onClick={reset}>
              Change
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Part size" hint="in megabytes">
              <input
                type="number"
                className="field mt-1"
                min={1}
                step={1}
                value={size}
                onChange={(event) => {
                  setSize(Math.max(1, Number(event.target.value)));
                  setParts([]);
                }}
                aria-label="Part size in megabytes"
              />
            </Field>
            <div className="flex items-end">
              <button type="button" className="btn btn-primary w-full" onClick={split}>
                Split file
              </button>
            </div>
          </div>

          {parts.length ? (
            <div className="mt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Stats
                  items={[
                    { label: "parts", value: String(parts.length) },
                    { label: "each", value: formatBytes(parts[0].size) },
                  ]}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void downloadAll()}
                  disabled={busy}
                >
                  {busy ? "Saving…" : "Download all"}
                </button>
              </div>

              <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
                {parts.map((part, index) => (
                  <li key={index} className="flex items-center gap-3 p-3">
                    <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-ink">
                      {partName(index)}
                    </span>
                    <span className="font-mono text-[11px] text-muted">{formatBytes(part.size)}</span>
                    <button
                      type="button"
                      className="btn px-2 py-1 text-xs"
                      onClick={() => downloadBlob(part, partName(index))}
                    >
                      Save
                    </button>
                  </li>
                ))}
              </ul>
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
