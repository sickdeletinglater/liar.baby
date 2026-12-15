"use client";

import { useState } from "react";
import { CopyButton, DropZone, Note, Stats } from "@/components/ui";
import { detectFile, hexDump, type Detection } from "@/lib/files/magic";
import { formatBytes } from "@/lib/utils";

export default function FileTypeDetector() {
  const [file, setFile] = useState<File | null>(null);
  const [detection, setDetection] = useState<Detection | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addFile(files: File[]) {
    const next = files[0];
    if (!next) return;
    setBusy(true);
    setError("");
    setFile(next);
    setDetection(null);
    try {
      const head = new Uint8Array(await next.slice(0, 65536).arrayBuffer());
      setDetection(detectFile(head, next.name));
    } catch {
      setError("This file could not be read.");
      setFile(null);
    } finally {
      setBusy(false);
    }
  }

  const hex = detection ? hexDump(detection.head) : "";

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept="*"
        onFiles={(files) => void addFile(files)}
        compact={Boolean(file)}
        title="Drop any file"
        hint="the bytes are read in your browser and never uploaded."
      />

      {busy ? <p className="mt-4 text-sm text-muted">Reading the bytes…</p> : null}

      {file && detection ? (
        <>
          <div className="mt-5 overflow-hidden rounded-xl border border-line">
            <div className="divide-y divide-line">
              {[
                { label: "Name", value: file.name },
                { label: "Real type", value: detection.detected?.name ?? "Unknown" },
                { label: "MIME type", value: detection.detected?.mime ?? "application/octet-stream" },
                { label: "Extension", value: detection.detected?.extension ?? "—" },
                { label: "Size", value: formatBytes(file.size) },
              ].map((row) => (
                <div key={row.label} className="flex flex-wrap items-baseline gap-2 px-3 py-2">
                  <span className="w-24 shrink-0 text-[11px] text-muted">{row.label}</span>
                  <span className="min-w-0 flex-1 break-all font-mono text-[12px] text-ink/90">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4">
            {detection.mismatch ? (
              <Note>{detection.mismatch}</Note>
            ) : detection.detected ? (
              <p className="rounded-xl border border-line bg-bg px-3 py-2 text-[12px] text-muted">
                The name and the bytes agree.
                {detection.text ? " This file holds plain text." : ""}
              </p>
            ) : (
              <Note>
                This does not match any known file signature. It may be a text file or a format with
                no header.
              </Note>
            )}
          </div>

          {hex ? (
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="label">First {detection.head.length} bytes</span>
                <CopyButton value={hex} className="btn-ghost px-2 py-1 text-[11px]" />
              </div>
              <pre className="mt-1.5 overflow-x-auto rounded-xl border border-line bg-bg p-3 font-mono text-[11.5px] leading-relaxed text-ink/90">
                {hex}
              </pre>
            </div>
          ) : null}

          <div className="mt-4">
            <Stats
              items={[
                { label: "size", value: formatBytes(file.size) },
                { label: "kind", value: detection.detected?.kind ?? "unknown" },
              ]}
            />
          </div>
        </>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
        The type comes from the first bytes of the file, not from its name. A file named .jpg that is
        really a PNG is reported as a PNG.
      </p>
    </div>
  );
}
