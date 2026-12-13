"use client";

import { useState } from "react";
import JSZip from "jszip";
import { DropZone, Note, Stats } from "@/components/ui";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";

function isZip(file: File): boolean {
  return file.type === "application/zip" || file.name.toLowerCase().endsWith(".zip");
}

export default function ArchiveTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [archive, setArchive] = useState<JSZip | null>(null);
  const [entries, setEntries] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function reset() {
    setFiles([]);
    setArchive(null);
    setEntries([]);
    setError("");
  }

  async function addFiles(next: File[]) {
    if (!next.length) return;
    setError("");
    setFiles([]);
    setArchive(null);
    setEntries([]);

    if (next.length === 1 && isZip(next[0])) {
      setBusy(true);
      try {
        const zip = await JSZip.loadAsync(next[0]);
        const list = Object.values(zip.files)
          .filter((entry) => !entry.dir)
          .map((entry) => entry.name);
        if (!list.length) throw new Error("This zip file has no files in it.");
        setArchive(zip);
        setEntries(list);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "This zip file could not be read.");
      } finally {
        setBusy(false);
      }
      return;
    }

    setFiles(next);
  }

  async function makeZip() {
    if (!files.length || busy) return;
    setBusy(true);
    setError("");
    try {
      const zip = new JSZip();
      const used = new Set<string>();
      for (const file of files) {
        let name = file.name;
        let count = 1;
        while (used.has(name)) {
          const dot = file.name.lastIndexOf(".");
          name =
            dot > 0
              ? `${file.name.slice(0, dot)}-${count}${file.name.slice(dot)}`
              : `${file.name}-${count}`;
          count += 1;
        }
        used.add(name);
        zip.file(name, file);
      }
      const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
      downloadBlob(blob, `${baseName(files[0].name)}-and-${files.length - 1}-more.zip`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The zip file could not be made.");
    } finally {
      setBusy(false);
    }
  }

  async function extract(name: string) {
    if (!archive) return;
    const entry = archive.file(name);
    if (!entry) return;
    const blob = await entry.async("blob");
    downloadBlob(blob, name.split("/").pop() ?? name);
  }

  async function extractAll() {
    if (!archive || busy) return;
    setBusy(true);
    setError("");
    try {
      for (const name of entries) {
        await extract(name);
        await new Promise((done) => setTimeout(done, 200));
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The files could not be extracted.");
    } finally {
      setBusy(false);
    }
  }

  const total = files.reduce((sum, file) => sum + file.size, 0);

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        multiple
        onFiles={(next) => void addFiles(next)}
        compact={Boolean(files.length || entries.length)}
        title="Drop files or a zip"
        hint="Several files become one zip. A zip opens so you can take files out."
      />

      {files.length ? (
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "files", value: String(files.length) },
                { label: "total", value: formatBytes(total) },
              ]}
            />
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void makeZip()}
                disabled={busy}
              >
                {busy ? "Zipping…" : "Make zip"}
              </button>
              <button type="button" className="btn" onClick={reset} disabled={busy}>
                Clear
              </button>
            </div>
          </div>

          <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`} className="flex items-center gap-3 p-3">
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{file.name}</span>
                <span className="font-mono text-[11px] text-muted">{formatBytes(file.size)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {entries.length ? (
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Stats items={[{ label: "files", value: String(entries.length) }]} />
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void extractAll()}
                disabled={busy}
              >
                {busy ? "Extracting…" : "Download all"}
              </button>
              <button type="button" className="btn" onClick={reset} disabled={busy}>
                Clear
              </button>
            </div>
          </div>

          <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
            {entries.map((name) => (
              <li key={name} className="flex items-center gap-3 p-3">
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{name}</span>
                <button
                  type="button"
                  className="btn px-2 py-1 text-xs"
                  onClick={() => void extract(name)}
                >
                  Save
                </button>
              </li>
            ))}
          </ul>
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
