"use client";

import { useState } from "react";
import { DropZone, Field, Note, Stats } from "@/components/ui";
import { pdfBlob, pdfFilename } from "@/lib/pdf/core";
import { isPasswordError, unlockPdf } from "@/lib/pdf/extra";
import { downloadBlob, formatBytes } from "@/lib/utils";

export default function PdfUnlock() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [result, setResult] = useState<Uint8Array | null>(null);
  const [progress, setProgress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function addFile(files: File[]) {
    const next = files[0];
    if (!next) return;
    setFile(next);
    setResult(null);
    setError("");
    setProgress("");
  }

  async function unlock() {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    setResult(null);
    setProgress("Opening the PDF…");
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const output = await unlockPdf(bytes, password, (done, total) => {
        setProgress(`Copying page ${done} of ${total}…`);
      });
      setResult(output);
      setProgress("");
    } catch (cause) {
      setProgress("");
      setError(
        isPasswordError(cause)
          ? "That password did not open the PDF. Check the capitals and try again."
          : cause instanceof Error
            ? cause.message
            : "The PDF could not be opened.",
      );
    } finally {
      setBusy(false);
    }
  }

  function save() {
    if (!file || !result) return;
    downloadBlob(pdfBlob(result), pdfFilename(file.name, "unlocked"));
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept="application/pdf,.pdf"
        onFiles={addFile}
        compact={Boolean(file)}
        title="Drop the locked PDF"
        hint="PDF. It stays in your browser."
      />

      {file ? (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <Field label="Password" hint="the one the PDF asks for">
              <div className="flex gap-2">
                <input
                  type={show ? "text" : "password"}
                  className="field text-sm"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Password"
                  autoComplete="off"
                />
                <button
                  type="button"
                  className="btn btn-ghost shrink-0 px-3 text-[12px]"
                  onClick={() => setShow((value) => !value)}
                >
                  {show ? "Hide" : "Show"}
                </button>
              </div>
            </Field>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={() => void unlock()}
            >
              {busy ? "Working…" : "Remove the password"}
            </button>
          </div>

          {progress ? <p className="mt-3 text-sm text-muted">{progress}</p> : null}

          {result ? (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-bg px-4 py-3">
              <Stats
                items={[
                  { label: "in", value: formatBytes(file.size) },
                  { label: "out", value: formatBytes(result.byteLength) },
                  { label: "password", value: "removed" },
                ]}
              />
              <button type="button" className="btn btn-primary" onClick={save}>
                Download PDF
              </button>
            </div>
          ) : null}
        </>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      <div className="mt-4 rounded-xl border border-line bg-bg px-4 py-3">
        <p className="text-[12px] leading-relaxed text-muted">
          Each page is copied as a picture at 150 dpi, so the new file opens with no password. The
          cost is that the text is no longer selectable or searchable. Only unlock a PDF you have the
          right to open.
        </p>
      </div>
    </div>
  );
}
