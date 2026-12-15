"use client";

import { useRef, useState } from "react";
import JSZip from "jszip";
import { DropZone, Field, Note, Segmented, Slider, Stats } from "@/components/ui";
import { baseName, downloadBlob, formatBytes, withExtension } from "@/lib/utils";

type Format = "png" | "jpeg";
type Status = "waiting" | "working" | "done" | "failed";

type Item = {
  id: string;
  name: string;
  size: number;
  status: Status;
  message?: string;
  blob?: Blob;
};

type ConvertOptions = {
  blob: Blob;
  toType?: string;
  quality?: number;
  multiple?: boolean;
};

type Converter = (options: ConvertOptions) => Promise<Blob | Blob[]>;

const FORMATS: { value: Format; label: string }[] = [
  { value: "png", label: "PNG" },
  { value: "jpeg", label: "JPEG" },
];

const ACCEPT = ".heic,.heif,image/heic,image/heif,image/heic-sequence";

export default function HeicConverter() {
  const [items, setItems] = useState<Item[]>([]);
  const [format, setFormat] = useState<Format>("png");
  const [quality, setQuality] = useState(90);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const converter = useRef<Converter | null>(null);

  async function loadConverter(): Promise<Converter> {
    if (converter.current) return converter.current;
    const module = (await import("heic2any")) as unknown as { default?: Converter };
    const convert = module.default ?? (module as unknown as Converter);
    if (typeof convert !== "function") {
      throw new Error("The HEIC decoder did not load. Reload the page and try again.");
    }
    converter.current = convert;
    return convert;
  }

  function patch(id: string, changes: Partial<Item>) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    );
  }

  async function convertAll(files: File[]) {
    setError("");
    const next: Item[] = files.map((file, index) => ({
      id: `${file.name}-${Date.now()}-${index}`,
      name: file.name,
      size: file.size,
      status: "waiting",
    }));
    setItems(next);
    setProgress(0);
    setBusy(true);

    try {
      const convert = await loadConverter();
      for (let index = 0; index < next.length; index += 1) {
        const item = next[index];
        const file = files[index];
        patch(item.id, { status: "working" });
        try {
          const result = await convert({
            blob: file,
            toType: format === "png" ? "image/png" : "image/jpeg",
            quality: quality / 100,
          });
          const blob = Array.isArray(result) ? result[0] : result;
          if (!blob) throw new Error("no image");
          patch(item.id, { status: "done", blob });
        } catch {
          patch(item.id, {
            status: "failed",
            message:
              "This file could not be decoded. Check that it is a real HEIC or HEIF photo, not only a renamed file.",
          });
        }
        setProgress((index + 1) / next.length);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The HEIC decoder did not load.");
    } finally {
      setBusy(false);
    }
  }

  async function downloadZip() {
    const done = items.filter((item) => item.status === "done" && item.blob);
    if (!done.length) return;
    const zip = new JSZip();
    for (const item of done) {
      zip.file(withExtension(item.name, format === "png" ? "png" : "jpg"), item.blob!);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, "converted-photos.zip");
  }

  const done = items.filter((item) => item.status === "done");
  const failed = items.filter((item) => item.status === "failed");

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={ACCEPT}
        multiple
        onFiles={(files) => void convertAll(files)}
        compact={items.length > 0}
        title="Drop the HEIC photos"
        hint=".heic and .heif. Several files at once."
      />

      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field label="Save as">
          <Segmented label="Output format" value={format} onChange={setFormat} options={FORMATS} />
        </Field>
        {format === "jpeg" ? (
          <Slider
            label="Quality"
            value={quality}
            min={50}
            max={100}
            onChange={setQuality}
            display={`${quality}%`}
          />
        ) : (
          <p className="pb-1 text-[11px] text-muted">PNG keeps every pixel. The files are larger.</p>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void downloadZip()}
            disabled={busy || !done.length}
          >
            Download ZIP
          </button>
          <button
            type="button"
            className="btn"
            disabled={busy || !items.length}
            onClick={() => {
              setItems([]);
              setProgress(0);
              setError("");
            }}
          >
            Clear
          </button>
        </div>
      </div>

      {items.length ? (
        <>
          <div className="mt-4 divide-y divide-line rounded-lg border border-line">
            {items.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center gap-2 px-3 py-2">
                <span className="min-w-0 flex-1 truncate text-sm text-ink">{item.name}</span>
                <span className="shrink-0 font-mono text-[11px] text-muted">
                  {formatBytes(item.size)}
                </span>
                {item.status === "waiting" ? (
                  <span className="text-[11px] text-muted">waiting</span>
                ) : null}
                {item.status === "working" ? (
                  <span className="text-[11px] text-muted">working…</span>
                ) : null}
                {item.status === "done" && item.blob ? (
                  <>
                    <span className="font-mono text-[11px] text-muted">
                      {formatBytes(item.blob.size)}
                    </span>
                    <button
                      type="button"
                      className="btn px-2 py-0.5 text-[11px]"
                      onClick={() =>
                        downloadBlob(
                          item.blob!,
                          withExtension(item.name, format === "png" ? "png" : "jpg"),
                        )
                      }
                    >
                      Save
                    </button>
                  </>
                ) : null}
                {item.status === "failed" ? (
                  <span className="text-[11px] text-red-500">could not be read</span>
                ) : null}
              </div>
            ))}
          </div>

          <div className="mt-3">
            <Stats
              items={[
                { label: "files", value: `${items.length}` },
                { label: "done", value: `${done.length}` },
                { label: "failed", value: `${failed.length}` },
                { label: "progress", value: busy ? `${Math.round(progress * 100)}%` : "—" },
              ]}
            />
          </div>
        </>
      ) : null}

      {failed.length ? (
        <div className="mt-3 space-y-2">
          {failed.map((item) => (
            <Note key={item.id}>
              {item.name}: {item.message}
            </Note>
          ))}
        </div>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      <div className="mt-4">
        <Note>
          The decode runs in your browser, so no photo is uploaded. A HEIC file with a password or
          one from a camera brand with its own format may not decode. In that case export it from
          the phone as JPG. Downloads are named {baseName("Photo.HEIC")}.png style.
        </Note>
      </div>
    </div>
  );
}
