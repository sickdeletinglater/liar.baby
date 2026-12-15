"use client";

import { useMemo, useState } from "react";
import { CopyButton, DropZone, Field, Note, Segmented, Stats } from "@/components/ui";
import { formatDump, type OffsetBase } from "@/lib/nerd/hexdump";
import { downloadText, formatBytes } from "@/lib/utils";

type Source = "text" | "file";

const SOURCES: { value: Source; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "file", label: "File" },
];
const BASES: { value: OffsetBase; label: string }[] = [
  { value: "hex", label: "Hex offset" },
  { value: "decimal", label: "Decimal offset" },
];
const PER_LINE = [8, 16, 24, 32];
const LIMIT = 2 * 1024 * 1024;

const SAMPLE = "Hello, world!\nA hex dump shows each byte in hex, then the same bytes as text.";

export default function HexDump() {
  const [source, setSource] = useState<Source>("text");
  const [text, setText] = useState(SAMPLE);
  const [file, setFile] = useState<{ name: string; bytes: Uint8Array } | null>(null);
  const [perLine, setPerLine] = useState(16);
  const [base, setBase] = useState<OffsetBase>("hex");
  const [error, setError] = useState("");

  const bytes = useMemo(() => {
    if (source === "file") return file?.bytes ?? new Uint8Array();
    return new TextEncoder().encode(text);
  }, [source, text, file]);

  const dump = useMemo(() => formatDump(bytes, perLine, base), [bytes, perLine, base]);

  async function load(files: File[]) {
    const picked = files[0];
    if (!picked) return;
    if (picked.size > LIMIT) {
      setError(`${picked.name} is larger than ${formatBytes(LIMIT)}. Use a smaller file.`);
      return;
    }
    try {
      const buffer = await picked.arrayBuffer();
      setFile({ name: picked.name, bytes: new Uint8Array(buffer) });
      setSource("file");
      setError("");
    } catch {
      setError("This file could not be read.");
    }
  }

  const fileName = file ? `${file.name.replace(/\.[^.]+$/, "")}-dump.txt` : "hex-dump.txt";

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Source" value={source} onChange={setSource} options={SOURCES} />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => {
              setSource("text");
              setText(SAMPLE);
              setError("");
            }}
          >
            Sample
          </button>
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => {
              setText("");
              setFile(null);
              setError("");
            }}
            disabled={!text && !file}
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
              placeholder="Type or paste the text to dump"
              aria-label="Text to dump"
              spellCheck={false}
            />
          </Field>
        ) : file ? (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-bg px-4 py-3">
            <span className="min-w-0 flex-1 truncate text-sm text-ink">{file.name}</span>
            <span className="font-mono text-xs text-muted">{formatBytes(file.bytes.length)}</span>
            <button type="button" className="btn px-2.5 py-1 text-xs" onClick={() => setFile(null)}>
              Remove
            </button>
          </div>
        ) : (
          <DropZone
            onFiles={load}
            title="Drop a file here"
            hint={`up to ${formatBytes(LIMIT)}. it stays in your browser.`}
            compact
          />
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-4">
        <Field label="Bytes per line">
          <select
            className="field w-24 py-1.5 text-sm"
            value={perLine}
            onChange={(event) => setPerLine(Number(event.target.value))}
            aria-label="Bytes per line"
          >
            {PER_LINE.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </Field>
        <Segmented label="Offset base" value={base} onChange={setBase} options={BASES} />
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            onClick={() => downloadText(dump, fileName)}
            disabled={!dump}
          >
            Download
          </button>
          <CopyButton value={dump} label="Copy" className="px-2.5 py-1 text-xs" />
        </div>
      </div>

      {error ? (
        <div className="mt-3">
          <Note>{error}</Note>
        </div>
      ) : null}

      <div className="mt-4 h-80 overflow-auto rounded-xl border border-line bg-bg p-3">
        <pre className="whitespace-pre font-mono text-[11px] leading-relaxed text-ink/90">
          {dump || <span className="text-muted">The dump appears here.</span>}
        </pre>
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "bytes", value: String(bytes.length) },
            { label: "lines", value: String(bytes.length ? Math.ceil(bytes.length / perLine) : 0) },
            { label: "source", value: source === "file" ? file?.name ?? "no file" : "text" },
          ]}
        />
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        The offset is the byte position at the start of each row. Bytes outside the printable range
        show as a dot in the text column.
      </p>
    </div>
  );
}
