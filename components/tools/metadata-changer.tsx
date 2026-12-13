"use client";

import { useEffect, useState } from "react";
import { DropZone, Note, Stats } from "@/components/ui";
import { readAudio, writeAudio } from "@/lib/audio/metadata";
import { stripMetadata } from "@/lib/image/metadata";
import { readPdf, writePdf } from "@/lib/pdf/metadata";
import { baseName, downloadBlob, formatBytes } from "@/lib/utils";
import { audioFields, fieldsToAudio } from "./metadata/audio";
import { AudioFields } from "./metadata/audio-fields";
import { EMPTY, FORMATS, detectKind, type CoverState, type Fields, type Loaded } from "./metadata/formats";
import { readImage, writeImage } from "./metadata/image";
import { ImageFields } from "./metadata/image-fields";
import { fieldsToPdf, pdfFields } from "./metadata/pdf";
import { PdfFields } from "./metadata/pdf-fields";

export default function MetadataChanger() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [fields, setFields] = useState<Fields>({ ...EMPTY });
  const [imagePreview, setImagePreview] = useState("");
  const [cover, setCover] = useState<CoverState | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");

  useEffect(
    () => () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    },
    [imagePreview],
  );

  useEffect(
    () => () => {
      if (cover) URL.revokeObjectURL(cover.url);
    },
    [cover],
  );

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError("");
    setSaved("");
    setLoaded(null);
    setFields({ ...EMPTY });
    setImagePreview("");
    setCover(null);
    if (file.size > 200 * 1024 * 1024) {
      setError("Choose a file smaller than 200 MB.");
      return;
    }
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const kind = detectKind(file, bytes);
      if (!kind) {
        setError("This format has no supported metadata editor. Use JPG, PNG, PDF, MP3, FLAC or WAV.");
        return;
      }
      let next: Fields;
      if (kind === "jpeg" || kind === "png") {
        next = await readImage(kind, file, bytes);
        setImagePreview(URL.createObjectURL(file));
      } else if (kind === "pdf") {
        next = pdfFields(await readPdf(bytes));
      } else {
        const tags = readAudio(kind, bytes);
        next = audioFields(tags);
        if (tags.cover) {
          setCover({
            ...tags.cover,
            name: "Cover",
            url: URL.createObjectURL(new Blob([tags.cover.data as BlobPart], { type: tags.cover.mime })),
          });
        }
      }
      setLoaded({ file, kind });
      setFields(next);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "This file could not be read.");
    }
  }

  async function chooseCover(files: File[]) {
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose a JPG, PNG or other image for the cover.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Choose a cover image smaller than 10 MB.");
      return;
    }
    try {
      const data = new Uint8Array(await file.arrayBuffer());
      setCover({
        data,
        mime: file.type || "image/jpeg",
        name: file.name,
        url: URL.createObjectURL(file),
      });
      setSaved("");
      setError("");
    } catch {
      setError("The cover image could not be read.");
    }
  }

  function patch(key: keyof Fields, value: string) {
    setFields((current) => ({ ...current, [key]: value }));
    setSaved("");
  }

  function reset() {
    setLoaded(null);
    setFields({ ...EMPTY });
    setImagePreview("");
    setCover(null);
    setBusy(false);
    setSaved("");
    setError("");
  }

  async function removeAll() {
    if (!loaded) return;
    setBusy(true);
    setError("");
    setSaved("");
    try {
      const bytes = new Uint8Array(await loaded.file.arrayBuffer());
      let blob: Blob;
      if (loaded.kind === "jpeg" || loaded.kind === "png") {
        const stripped = stripMetadata(bytes, true);
        blob = new Blob([stripped.data as BlobPart], { type: FORMATS[loaded.kind].mime });
      } else if (loaded.kind === "pdf") {
        const output = await writePdf(bytes, fieldsToPdf(EMPTY));
        blob = new Blob([output as BlobPart], { type: FORMATS.pdf.mime });
      } else {
        const output = writeAudio(loaded.kind, bytes, fieldsToAudio(EMPTY, null));
        blob = new Blob([output as BlobPart], { type: FORMATS[loaded.kind].mime });
      }
      downloadBlob(
        blob,
        `${baseName(loaded.file.name)}-clean.${FORMATS[loaded.kind].extension}`,
      );
      setFields({ ...EMPTY });
      setCover(null);
      setSaved("All metadata removed.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The metadata could not be removed.");
    } finally {
      setBusy(false);
    }
  }

  async function apply() {
    if (!loaded) return;
    setBusy(true);
    setError("");
    setSaved("");
    try {
      const bytes = new Uint8Array(await loaded.file.arrayBuffer());
      let blob: Blob;
      if (loaded.kind === "jpeg" || loaded.kind === "png") {
        blob = await writeImage(loaded.kind, loaded.file, fields);
      } else if (loaded.kind === "pdf") {
        const output = await writePdf(bytes, fieldsToPdf(fields));
        blob = new Blob([output as BlobPart], { type: FORMATS.pdf.mime });
      } else {
        const output = writeAudio(loaded.kind, bytes, fieldsToAudio(fields, cover));
        blob = new Blob([output as BlobPart], { type: FORMATS[loaded.kind].mime });
      }
      downloadBlob(
        blob,
        `${baseName(loaded.file.name)}-metadata.${FORMATS[loaded.kind].extension}`,
      );
      setSaved("Saved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The metadata could not be changed.");
    } finally {
      setBusy(false);
    }
  }

  const preview = imagePreview || cover?.url || "";

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        onFiles={addFile}
        compact={Boolean(loaded)}
        title="Drop a file"
        hint="JPG · PNG · PDF · MP3 · FLAC · WAV"
      />

      {loaded ? (
        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            {preview ? (
              <img
                src={preview}
                alt={imagePreview ? "Selected file preview" : "Cover preview"}
                className="h-20 w-20 rounded-xl border border-line object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-line bg-bg text-muted">
                {loaded.kind === "pdf" ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden className="h-7 w-7">
                    <path d="M6 3h8l4 4v14H6z" />
                    <path d="M14 3v4h4M9 13h6M9 17h6" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden className="h-7 w-7">
                    <path d="M9 18V5l10-2v13" />
                    <circle cx="6" cy="18" r="3" />
                    <circle cx="16" cy="16" r="3" />
                  </svg>
                )}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-ink">{loaded.file.name}</p>
              <div className="mt-1">
                <Stats
                  items={[
                    { label: "format", value: FORMATS[loaded.kind].label },
                    { label: "file", value: formatBytes(loaded.file.size) },
                  ]}
                />
              </div>
            </div>
            <button type="button" className="btn btn-ghost px-2 py-1 text-xs" onClick={reset}>
              Clear
            </button>
          </div>

          {loaded.kind === "jpeg" || loaded.kind === "png" ? (
            <ImageFields kind={loaded.kind} fields={fields} onChange={patch} />
          ) : null}

          {loaded.kind === "pdf" ? <PdfFields fields={fields} onChange={patch} /> : null}

          {loaded.kind === "mp3" || loaded.kind === "flac" || loaded.kind === "wav" ? (
            <AudioFields
              kind={loaded.kind}
              fields={fields}
              cover={cover}
              onChange={patch}
              onChooseCover={(files) => void chooseCover(files)}
              onRemoveCover={() => setCover(null)}
            />
          ) : null}

          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={apply} disabled={busy}>
              {busy ? "Applying…" : "Save tags"}
            </button>
            <button type="button" className="btn" onClick={removeAll} disabled={busy}>
              Remove all metadata
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setFields({ ...EMPTY });
                setSaved("");
              }}
              disabled={busy}
            >
              Clear fields
            </button>
          </div>

          {saved ? <p className="text-xs text-accent">{saved}</p> : null}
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
