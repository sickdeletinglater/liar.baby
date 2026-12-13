"use client";

import { useState } from "react";
import { Check, DropZone, Field, Note, Segmented, Stats } from "@/components/ui";
import { ageMode, ageOutputName } from "@/lib/dev/age";
import { downloadBlob, formatBytes } from "@/lib/utils";

type Output = { name: string; blob: Blob };
type Mode = "encrypt" | "decrypt";

export default function FileEncrypter() {
  const [file, setFile] = useState<File | null>(null);
  const [passphrase, setPassphrase] = useState("");
  const [show, setShow] = useState(false);
  const [mode, setMode] = useState<Mode>("encrypt");
  const [output, setOutput] = useState<Output | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addFile(files: File[]) {
    const next = files[0];
    if (!next) return;
    setFile(next);
    setOutput(null);
    setError("");
    try {
      const head = new Uint8Array(await next.slice(0, 128).arrayBuffer());
      setMode(ageMode(head));
    } catch {
      setMode("encrypt");
    }
  }

  async function run() {
    if (!file) {
      setError("Choose a file first.");
      return;
    }
    if (passphrase.length < 8) {
      setError("Use at least 8 characters. A longer passphrase is safer.");
      return;
    }
    setBusy(true);
    setError("");
    setOutput(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (mode === "encrypt") {
        const { Encrypter } = await import("age-encryption");
        const encrypter = new Encrypter();
        encrypter.setPassphrase(passphrase);
        const encrypted = await encrypter.encrypt(bytes);
        setOutput({
          name: ageOutputName(file.name, "encrypt"),
          blob: new Blob([new Uint8Array(encrypted)], { type: "application/octet-stream" }),
        });
      } else {
        const { Decrypter } = await import("age-encryption");
        const decrypter = new Decrypter();
        decrypter.addPassphrase(passphrase);
        const decrypted = await decrypter.decrypt(bytes);
        setOutput({
          name: ageOutputName(file.name, "decrypt"),
          blob: new Blob([new Uint8Array(decrypted)], { type: "application/octet-stream" }),
        });
      }
    } catch {
      setError(
        mode === "encrypt"
          ? "This file could not be encrypted. Try another file."
          : "This file could not be opened. Check the passphrase and the file.",
      );
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setFile(null);
    setPassphrase("");
    setOutput(null);
    setError("");
    setMode("encrypt");
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        onFiles={addFile}
        compact={Boolean(file)}
        title="Drop a file or paste here"
        hint="Any file"
      />

      {file ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_290px]">
          <div className="space-y-4 rounded-xl border border-line bg-bg/45 p-4">
            <div>
              <span className="label">File</span>
              <p className="mt-1 break-all text-sm text-ink">{file.name}</p>
              <p className="mt-1 font-mono text-[11px] text-muted">
                {formatBytes(file.size)} · {mode}
              </p>
            </div>

            <Segmented
              label="Operation"
              value={mode}
              onChange={(value) => {
                setMode(value);
                setOutput(null);
                setError("");
              }}
              options={[
                { value: "encrypt", label: "Encrypt" },
                { value: "decrypt", label: "Decrypt" },
              ]}
            />

            <Field label="Passphrase">
              <input
                className="field"
                type={show ? "text" : "password"}
                value={passphrase}
                onChange={(event) => setPassphrase(event.target.value)}
                placeholder="At least 8 characters"
                autoComplete="new-password"
              />
            </Field>
            <Check label="Show passphrase" checked={show} onChange={setShow} />
            <button type="button" className="btn btn-primary w-full" disabled={busy} onClick={() => void run()}>
              {busy ? "Working…" : mode === "encrypt" ? "Encrypt file" : "Decrypt file"}
            </button>
            {output ? (
              <button
                type="button"
                className="btn w-full"
                onClick={() => downloadBlob(output.blob, output.name)}
              >
                Download
              </button>
            ) : null}
            <button type="button" className="btn w-full" onClick={reset}>
              Start over
            </button>
          </div>

          <div className="space-y-4">
            <Stats
              items={[
                { label: "input", value: formatBytes(file.size) },
                { label: "operation", value: mode },
                { label: "output", value: output ? formatBytes(output.blob.size) : "—" },
              ]}
            />
            <p className="rounded-xl border border-line bg-bg/40 p-4 text-xs leading-relaxed text-muted">
              If you lose the passphrase, the file cannot be recovered.
            </p>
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
