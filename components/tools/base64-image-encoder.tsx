"use client";

import { useState } from "react";
import { CopyButton, DropZone, Note, Segmented, Stats } from "@/components/ui";
import { IMAGE_ACCEPT } from "@/lib/image/canvas";
import { baseName, downloadText, formatBytes } from "@/lib/utils";

type Encoded = {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUri: string;
  raw: string;
};

const MAX_BYTES = 5 * 1024 * 1024;

function readDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("The file could not be read."));
    reader.readAsDataURL(file);
  });
}

export default function Base64ImageEncoder() {
  const [items, setItems] = useState<Encoded[]>([]);
  const [selected, setSelected] = useState("");
  const [mode, setMode] = useState<"data" | "raw">("data");
  const [skipped, setSkipped] = useState<string[]>([]);
  const [error, setError] = useState("");

  async function addFiles(files: File[]) {
    setError("");
    const next: Encoded[] = [];
    const ignored: string[] = [];
    for (const file of files) {
      if (file.size > MAX_BYTES) {
        ignored.push(file.name);
        continue;
      }
      try {
        const dataUri = await readDataUri(file);
        next.push({
          id: crypto.randomUUID(),
          name: file.name,
          size: file.size,
          type: file.type,
          dataUri,
          raw: dataUri.slice(dataUri.indexOf(",") + 1),
        });
      } catch {
        ignored.push(file.name);
      }
    }
    if (next.length) {
      setItems((list) => [...list, ...next]);
      setSelected((current) => current || next[0].id);
    }
    setSkipped(ignored);
    if (!next.length && ignored.length) {
      setError("These files are too large or could not be read. The limit is 5 MB each.");
    }
  }

  function remove(id: string) {
    setItems((list) => {
      const remaining = list.filter((item) => item.id !== id);
      if (selected === id) setSelected(remaining[0]?.id ?? "");
      return remaining;
    });
  }

  function clear() {
    setItems([]);
    setSelected("");
    setSkipped([]);
    setError("");
  }

  const shown = items.find((item) => item.id === selected) ?? items[0];
  const value = shown ? (mode === "data" ? shown.dataUri : shown.raw) : "";
  const encodedBytes = shown ? Math.round((shown.raw.length * 3) / 4) : 0;

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        multiple
        onFiles={addFiles}
        compact={Boolean(items.length)}
        title="Drop images or paste here"
        hint="PNG, JPG, WebP, GIF"
      />

      {items.length ? (
        <>
          <div className="mt-5 grid gap-5 lg:grid-cols-[220px_1fr]">
            <div className="space-y-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 rounded-lg border border-line bg-bg p-2"
                >
                  <button
                    type="button"
                    aria-pressed={item.id === shown?.id}
                    onClick={() => setSelected(item.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <img
                      src={item.dataUri}
                      alt=""
                      className="h-9 w-9 shrink-0 rounded border border-line object-cover"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-xs text-ink">{item.name}</span>
                      <span className="block font-mono text-[10px] text-muted">
                        {formatBytes(item.size)}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    className="btn btn-ghost px-2 py-1 text-xs text-muted"
                    onClick={() => remove(item.id)}
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button type="button" className="btn w-full" onClick={clear}>
                Clear list
              </button>
            </div>

            <div className="min-w-0 space-y-3">
              {shown ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Segmented
                      label="Encoding"
                      value={mode}
                      onChange={setMode}
                      options={[
                        { value: "data", label: "Data URI" },
                        { value: "raw", label: "Raw Base64" },
                      ]}
                    />
                    <div className="flex flex-wrap gap-2">
                      <CopyButton value={value} label="Copy" />
                      <button
                        type="button"
                        className="btn"
                        onClick={() =>
                          downloadText(value, `${baseName(shown.name)}-base64.txt`)
                        }
                      >
                        Download
                      </button>
                    </div>
                  </div>
                  <textarea
                    aria-label="Base64 output"
                    readOnly
                    value={value}
                    className="field h-44 w-full resize-none font-mono text-[11px] leading-relaxed"
                    onFocus={(event) => event.currentTarget.select()}
                  />
                  <Stats
                    items={[
                      { label: "original", value: formatBytes(shown.size) },
                      { label: "output", value: formatBytes(encodedBytes) },
                      { label: "chars", value: `${shown.raw.length}` },
                      { label: "type", value: shown.type || "image" },
                    ]}
                  />
                </>
              ) : null}
            </div>
          </div>
        </>
      ) : null}

      {skipped.length ? (
        <p className="mt-3 text-xs text-muted">Skipped: {skipped.join(", ")}</p>
      ) : null}
      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
