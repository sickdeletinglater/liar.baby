"use client";

import { useEffect, useRef, useState } from "react";
import { Check, DropZone, Note, Stats } from "@/components/ui";
import * as exifr from "exifr";
import {
  detectImageKind,
  mimeFor,
  parseMetadata,
  stripMetadata,
  type ImageKind,
  type MetadataEntry,
  type StripResult,
} from "@/lib/image/metadata";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

type Loaded = {
  file: File;
  kind: ImageKind;
  preview: string;
};

type Result = {
  blob: Blob;
  removed: string[];
};

export default function MetadataStripper() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [entries, setEntries] = useState<MetadataEntry[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [keepProfile, setKeepProfile] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const bytes = useRef<Uint8Array | null>(null);
  const previewUrl = useRef("");

  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    },
    [],
  );

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    setBusy(true);
    setResult(null);
    setEntries([]);
    try {
      const data = new Uint8Array(await file.arrayBuffer());
      const kind = detectImageKind(data);
      if (!kind) throw new Error("This tool supports JPG and PNG files.");
      const report = parseMetadata(data);

      if (kind === "jpeg") {
        try {
          const exif = await exifr.parse(file, true);
          if (exif && typeof exif === "object") {
            const keys = Object.keys(exif).length;
            if (keys) report.entries.unshift({ label: "fields", detail: `${keys} found` });
          }
        } catch {}
      }

      bytes.current = data;
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      previewUrl.current = URL.createObjectURL(file);
      setLoaded({ file, kind, preview: previewUrl.current });
      setEntries(report.entries);

      const stripped: StripResult = stripMetadata(data, keepProfile);
      const blob = new Blob([stripped.data as BlobPart], { type: mimeFor(stripped.format) });
      setResult({ blob, removed: stripped.removed });
      setError("");
    } catch (cause) {
      bytes.current = null;
      setLoaded(null);
      setResult(null);
      setError(cause instanceof Error ? cause.message : "This file could not be read.");
    } finally {
      setBusy(false);
    }
  }

  function applyKeep(next: boolean) {
    setKeepProfile(next);
    if (!bytes.current) return;
    try {
      const stripped = stripMetadata(bytes.current, next);
      const blob = new Blob([stripped.data as BlobPart], { type: mimeFor(stripped.format) });
      setResult({ blob, removed: stripped.removed });
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The metadata could not be stripped.");
    }
  }

  function reset() {
    bytes.current = null;
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = "";
    setLoaded(null);
    setEntries([]);
    setResult(null);
    setError("");
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        onFiles={addFile}
        compact={Boolean(loaded)}
        title="Drop a JPG or PNG"
        hint="JPG, PNG"
      />

      {loaded ? (
        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={loaded.preview}
              alt="Selected image preview"
              className="h-20 w-20 rounded-xl border border-line object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-ink">{loaded.file.name}</p>
              <div className="mt-1">
                <Stats
                  items={[
                    { label: "format", value: loaded.kind === "jpeg" ? "JPG" : "PNG" },
                    { label: "before", value: formatBytes(loaded.file.size) },
                    { label: "after", value: result ? formatBytes(result.blob.size) : "—" },
                  ]}
                />
              </div>
            </div>
            <button type="button" className="btn btn-ghost px-2 py-1 text-xs" onClick={reset}>
              Clear
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="label">Found</span>
              <span className="font-mono text-[10px] text-muted">{entries.length} items</span>
            </div>
            {entries.length ? (
              <ul className="mt-2 space-y-1 rounded-xl border border-line bg-bg p-3">
                {entries.slice(0, 12).map((entry, index) => (
                  <li key={`${entry.label}-${index}`} className="flex items-baseline justify-between gap-3 text-xs">
                    <span className="text-ink">{entry.label}</span>
                    <span className="text-right text-muted">{entry.detail}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-muted">No metadata found.</p>
            )}
          </div>

          <Check
            label="Keep colour profile"
            checked={keepProfile}
            onChange={applyKeep}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!result || busy}
              onClick={() => {
                if (!result || !loaded) return;
                const extension = loaded.kind === "jpeg" ? "jpg" : "png";
                downloadBlob(result.blob, `${baseName(loaded.file.name)}-stripped.${extension}`);
              }}
            >
              Download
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
