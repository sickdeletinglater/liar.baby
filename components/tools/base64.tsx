"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, DropZone, Field, Note, Segmented, Stats } from "@/components/ui";
import { base64ToBytes, bytesToBase64, toBase64Url } from "@/lib/text/base64";
import { downloadBlob, downloadText, formatBytes } from "@/lib/utils";

type Mode = "encode" | "decode";
type Source = "text" | "file";
type LoadedFile = { name: string; type: string; size: number; bytes: Uint8Array };

const PREVIEW_LIMIT = 200_000;

function guessExtension(mime: string): string {
  if (mime.includes("png")) return "png";
  if (mime.includes("jpeg") || mime.includes("jpg")) return "jpg";
  if (mime.includes("webp")) return "webp";
  if (mime.includes("gif")) return "gif";
  if (mime.includes("pdf")) return "pdf";
  if (mime.includes("json")) return "json";
  if (mime.startsWith("text/")) return "txt";
  return "bin";
}

export default function Base64Tool() {
  const [mode, setMode] = useState<Mode>("encode");
  const [source, setSource] = useState<Source>("text");
  const [text, setText] = useState("");
  const [file, setFile] = useState<LoadedFile | null>(null);
  const [dataUrl, setDataUrl] = useState(false);
  const [urlSafe, setUrlSafe] = useState(false);
  const [fileName, setFileName] = useState("decoded.bin");

  const encoded = useMemo(() => {
    if (mode !== "encode") return { value: "", bytes: 0 };
    if (source === "file") {
      if (!file) return { value: "", bytes: 0 };
      const base64 = bytesToBase64(file.bytes);
      return {
        value: dataUrl
          ? `data:${file.type || "application/octet-stream"};base64,${base64}`
          : base64,
        bytes: file.bytes.length,
      };
    }
    if (!text) return { value: "", bytes: 0 };
    const bytes = new TextEncoder().encode(text);
    const base64 = bytesToBase64(bytes);
    return { value: urlSafe ? toBase64Url(base64) : base64, bytes: bytes.length };
  }, [mode, source, file, text, dataUrl, urlSafe]);

  const decoded = useMemo(() => {
    if (mode !== "decode") {
      return { text: "", bytes: null as Uint8Array | null, mime: "", note: "", error: "" };
    }
    const raw = text.trim();
    if (!raw) return { text: "", bytes: null, mime: "", note: "", error: "" };

    const dataMatch = raw.match(/^data:([^;,]*)[^,]*,/i);
    const mime = dataMatch?.[1] ?? "";
    const payload = dataMatch ? raw.slice(raw.indexOf(",") + 1) : raw;
    const clean = payload.replace(/\s+/g, "");

    if (!clean) return { text: "", bytes: null, mime, note: "", error: "" };
    if (/[^A-Za-z0-9+/=_-]/.test(clean)) {
      return {
        text: "",
        bytes: null,
        mime,
        note: "",
        error: "Invalid Base64. Use only A–Z, a–z, 0–9, +, /, - and _ characters.",
      };
    }
    if (clean.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "").length % 4 === 1) {
      return {
        text: "",
        bytes: null,
        mime,
        note: "",
        error: "This Base64 is incomplete. Check for missing characters at the end.",
      };
    }

    try {
      const bytes = base64ToBytes(clean);
      let value = "";
      let note = "";
      try {
        value = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch {
        value = new TextDecoder("utf-8").decode(bytes);
        note = "This is not text. Download the file instead.";
      }
      return { text: value, bytes, mime, note, error: "" };
    } catch {
      return {
        text: "",
        bytes: null,
        mime,
        note: "",
        error: "This Base64 could not be decoded. Check the characters and the padding at the end.",
      };
    }
  }, [mode, text]);

  const output = mode === "encode" ? encoded.value : decoded.text;
  const shown = output.length > PREVIEW_LIMIT ? `${output.slice(0, PREVIEW_LIMIT)}\n…` : output;
  const outputBytes =
    mode === "encode"
      ? new TextEncoder().encode(output).length
      : decoded.bytes?.length ?? 0;

  async function loadFile(files: File[]) {
    const picked = files[0];
    if (!picked) return;
    if (mode === "decode") {
      setText(await picked.text());
      return;
    }
    setFile({
      name: picked.name,
      type: picked.type,
      size: picked.size,
      bytes: new Uint8Array(await picked.arrayBuffer()),
    });
  }

  function downloadOutput() {
    if (!output) return;
    if (mode === "encode") {
      downloadText(output, "base64.txt");
      return;
    }
    if (!decoded.bytes) return;
    const type = decoded.mime || "application/octet-stream";
    const name = fileName.trim() || `decoded.${guessExtension(type)}`;
    downloadBlob(new Blob([new Uint8Array(decoded.bytes)], { type }), name);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Mode"
          value={mode}
          onChange={(value) => {
            setMode(value);
            setText("");
          }}
          options={[
            { value: "encode", label: "Encode" },
            { value: "decode", label: "Decode" },
          ]}
        />
        <Segmented
          label="Input type"
          value={source}
          onChange={(value) => {
            setSource(value);
            setText("");
            setFile(null);
          }}
          options={[
            { value: "text", label: "Text" },
            { value: "file", label: "File" },
          ]}
        />
      </div>

      <div className="mt-5 grid gap-4">
        {source === "file" ? (
          <DropZone
            compact
            accept={mode === "decode" ? ".txt,text/plain,application/octet-stream" : undefined}
            onFiles={loadFile}
            title={mode === "decode" ? "Drop a text file" : "Drop a file"}
            hint={mode === "decode" ? "TXT" : "any file type"}
          />
        ) : null}

        {source === "text" || mode === "decode" ? (
          <Field
            label={mode === "encode" ? "Plain text" : "Base64 input"}
            hint="text"
          >
            <textarea
              className="field min-h-36 resize-y font-mono text-sm leading-relaxed"
              value={text}
              spellCheck={false}
              onChange={(event) => setText(event.target.value)}
              placeholder={
                mode === "encode" ? "Type or paste text to encode…" : "Paste Base64 or a data: URL…"
              }
            />
          </Field>
        ) : null}

        {source === "file" && file ? (
          <div className="flex items-center justify-between rounded-md border border-line bg-bg px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{file.name}</p>
              <p className="font-mono text-[10px] text-muted">
                {file.type || "unknown type"} · {formatBytes(file.size)}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost px-2 py-1 text-xs"
              onClick={() => setFile(null)}
            >
              Remove
            </button>
          </div>
        ) : null}

        {mode === "encode" ? (
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {source === "text" ? (
              <Check label="URL-safe" checked={urlSafe} onChange={setUrlSafe} />
            ) : (
              <Check label="Include data URL" checked={dataUrl} onChange={setDataUrl} />
            )}
          </div>
        ) : null}

        {mode === "decode" && decoded.bytes ? (
          <Field label="Download name">
            <div className="flex flex-wrap gap-2">
              <input
                className="field min-w-40 flex-1 font-mono text-xs"
                value={fileName}
                onChange={(event) => setFileName(event.target.value)}
              />
              <button type="button" className="btn" onClick={downloadOutput}>
                Download
              </button>
            </div>
          </Field>
        ) : null}

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="label">{mode === "encode" ? "Base64 output" : "Decoded output"}</span>
            <CopyButton value={output} />
          </div>
          <pre className="max-h-64 min-h-28 overflow-auto whitespace-pre-wrap break-all rounded-md border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-ink/90">
            {shown || <span className="text-muted">The result appears here.</span>}
          </pre>
          {output.length > PREVIEW_LIMIT ? (
            <p className="text-[11px] text-muted">Preview clipped.</p>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "output", value: output ? `${output.length} chars` : "—" },
                { label: "bytes", value: outputBytes ? formatBytes(outputBytes) : "—" },
              ]}
            />
            {mode === "encode" ? (
              <button
                type="button"
                className="btn"
                onClick={() => downloadText(output, "base64.txt")}
                disabled={!output}
              >
                Download
              </button>
            ) : null}
          </div>
        </div>

        {decoded.error ? <Note>{decoded.error}</Note> : null}
        {decoded.note ? <p className="text-xs leading-relaxed text-muted">{decoded.note}</p> : null}
      </div>
    </div>
  );
}
