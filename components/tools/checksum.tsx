"use client";

import { useMemo, useState } from "react";
import { CopyButton, DropZone, Field, Note, Segmented, Stats } from "@/components/ui";
import { adler32, crc32, hex } from "@/lib/dev/checksum";

type Source = "text" | "file";

const SOURCES: { value: Source; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "file", label: "File" },
];

export default function Checksum() {
  const [source, setSource] = useState<Source>("text");
  const [text, setText] = useState("");
  const [file, setFile] = useState<{ name: string; bytes: Uint8Array } | null>(null);
  const [error, setError] = useState("");

  const bytes = useMemo(() => {
    if (source === "file") return file?.bytes ?? new Uint8Array();
    return new TextEncoder().encode(text);
  }, [source, text, file]);

  const crc = useMemo(() => crc32(bytes), [bytes]);
  const adler = useMemo(() => adler32(bytes), [bytes]);

  async function load(files: File[]) {
    const picked = files[0];
    if (!picked) return;
    try {
      const buffer = await picked.arrayBuffer();
      setFile({ name: picked.name, bytes: new Uint8Array(buffer) });
      setError("");
    } catch {
      setError("This file could not be read.");
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Source" value={source} onChange={setSource} options={SOURCES} />
        <div className="flex gap-2">
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            onClick={() => {
              setSource("text");
              setText("123456789");
            }}
          >
            Sample value
          </button>
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            disabled={!text && !file}
            onClick={() => {
              setText("");
              setFile(null);
              setError("");
            }}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-4">
        {source === "text" ? (
          <Field label="Text" hint={`${new TextEncoder().encode(text).length} bytes`}>
            <textarea
              className="field min-h-32 resize-y font-mono text-xs leading-relaxed"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Type or paste the text"
              spellCheck={false}
            />
          </Field>
        ) : file ? (
          <div className="flex items-center gap-3 rounded-xl border border-line bg-bg px-4 py-3">
            <span className="min-w-0 flex-1 truncate text-sm text-ink">{file.name}</span>
            <span className="font-mono text-xs text-muted">{file.bytes.length} bytes</span>
            <button type="button" className="btn px-2.5 py-1 text-xs" onClick={() => setFile(null)}>
              Remove
            </button>
          </div>
        ) : (
          <DropZone
            onFiles={load}
            title="Drop a file here"
            hint="it stays in your browser and is never uploaded."
            compact
          />
        )}
      </div>

      {error ? (
        <div className="mt-3">
          <Note>{error}</Note>
        </div>
      ) : null}

      <div className="mt-5 divide-y divide-line rounded-lg border border-line">
        {[
          { name: "CRC32", value: hex(crc), decimal: crc },
          { name: "Adler32", value: hex(adler), decimal: adler },
        ].map((row) => (
          <div key={row.name} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
            <span className="w-16 shrink-0 font-mono text-[11px] text-muted">{row.name}</span>
            <code className="min-w-0 flex-1 truncate font-mono text-xs text-ink/90">{row.value}</code>
            <span className="font-mono text-[11px] text-muted">{row.decimal}</span>
            <CopyButton value={row.value} label="Copy" className="btn-ghost px-2 py-1 text-[11px]" />
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "bytes", value: String(bytes.length) },
            { label: "source", value: source === "file" ? file?.name ?? "no file" : "text" },
          ]}
        />
      </div>

      <div className="mt-4">
        <Note>
          CRC32 and Adler32 find accidental damage such as a cut download or a bad write. They do not
          detect deliberate changes. Use SHA-256 for that.
        </Note>
      </div>
    </div>
  );
}
