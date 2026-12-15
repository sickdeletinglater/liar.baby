"use client";

import { useState } from "react";
import { CopyButton, Field, Note, Segmented, Slider, Stats } from "@/components/ui";
import {
  BCRYPT_MAX_COST,
  BCRYPT_MIN_COST,
  bcryptCost,
  bcryptHash,
  bcryptVerify,
  entropyBits,
  looksLikeBcrypt,
  looksLikePbkdf2,
  pbkdf2Hash,
  pbkdf2Verify,
} from "@/lib/security/password";

type Mode = "bcrypt" | "pbkdf2";

const MODES: { value: Mode; label: string }[] = [
  { value: "bcrypt", label: "bcrypt" },
  { value: "pbkdf2", label: "PBKDF2" },
];

const ITERATIONS = [
  { value: "100000", label: "100 k" },
  { value: "210000", label: "210 k" },
  { value: "600000", label: "600 k" },
];

export default function BcryptHash() {
  const [mode, setMode] = useState<Mode>("bcrypt");
  const [password, setPassword] = useState("");
  const [cost, setCost] = useState(10);
  const [iterations, setIterations] = useState("210000");
  const [hash, setHash] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [checkPassword, setCheckPassword] = useState("");
  const [checkHash, setCheckHash] = useState("");
  const [checkResult, setCheckResult] = useState<boolean | null>(null);
  const [checkError, setCheckError] = useState("");
  const [checkBusy, setCheckBusy] = useState(false);

  async function generate() {
    if (busy) return;
    if (!password) {
      setError("Type a password first.");
      return;
    }
    setBusy(true);
    setError("");
    setHash("");
    try {
      const value =
        mode === "bcrypt"
          ? await bcryptHash(password, cost)
          : await pbkdf2Hash(password, Number(iterations));
      setHash(value);
      setCheckHash(value);
      setCheckPassword(password);
      setCheckResult(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The hash could not be made.");
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    if (checkBusy) return;
    if (!checkHash.trim()) {
      setCheckError("Paste a hash to check.");
      return;
    }
    if (!checkPassword) {
      setCheckError("Type the password to compare.");
      return;
    }
    setCheckBusy(true);
    setCheckError("");
    setCheckResult(null);
    try {
      const valid =
        mode === "bcrypt"
          ? looksLikeBcrypt(checkHash)
            ? await bcryptVerify(checkPassword, checkHash)
            : null
          : looksLikePbkdf2(checkHash)
            ? await pbkdf2Verify(checkPassword, checkHash)
            : null;
      if (valid === null) {
        setCheckError(
          mode === "bcrypt"
            ? "That is not a bcrypt hash. A bcrypt hash starts with $2a$, $2b$ or $2y$ and is 60 characters long."
            : "That is not a PBKDF2 hash from this tool. The format is pbkdf2-sha256$iterations$salt$hash.",
        );
        return;
      }
      setCheckResult(valid);
    } catch {
      setCheckError("The hash could not be read.");
    } finally {
      setCheckBusy(false);
    }
  }

  const costNote =
    cost <= 8 ? "fast, good for a test only" : cost <= 11 ? "a common default" : "slow, for a busy login";

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Scheme" value={mode} onChange={setMode} options={MODES} />
        <span className="text-[11px] text-muted">all work stays in this browser</span>
      </div>

      <div className="mt-4">
        <Field label="Password" hint={`${entropyBits(password).toFixed(0)} bits`}>
          <input
            type="password"
            className="field font-mono text-sm"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="type a password"
            autoComplete="off"
            spellCheck={false}
            aria-label="Password to hash"
          />
        </Field>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {mode === "bcrypt" ? (
          <Slider
            label="Cost"
            value={cost}
            min={BCRYPT_MIN_COST}
            max={BCRYPT_MAX_COST}
            onChange={setCost}
            display={`${cost} · ${costNote}`}
          />
        ) : (
          <Field label="Iterations" hint="more is slower and stronger">
            <Segmented
              label="Iterations"
              value={iterations}
              onChange={setIterations}
              options={ITERATIONS}
            />
          </Field>
        )}
        <div className="flex items-end">
          <button
            type="button"
            className="btn btn-primary w-full sm:w-auto"
            onClick={() => void generate()}
            disabled={busy}
          >
            {busy ? "Working…" : "Make hash"}
          </button>
        </div>
      </div>

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      {hash ? (
        <div className="mt-4 rounded-xl border border-line bg-bg p-3">
          <div className="flex items-start gap-3">
            <code className="min-w-0 flex-1 break-all font-mono text-[12px] leading-relaxed text-ink">
              {hash}
            </code>
            <CopyButton value={hash} className="shrink-0 px-2 py-1 text-[11px]" />
          </div>
          <div className="mt-3 border-t border-line pt-3">
            <Stats
              items={[
                { label: "scheme", value: mode === "bcrypt" ? "bcrypt" : "PBKDF2-SHA256" },
                ...(mode === "bcrypt"
                  ? [{ label: "cost", value: String(bcryptCost(hash) ?? cost) }]
                  : [{ label: "iterations", value: Number(iterations).toLocaleString("en-GB") }]),
                { label: "length", value: `${hash.length} chars` },
              ]}
            />
          </div>
        </div>
      ) : null}

      <div className="mt-6 border-t border-line pt-5">
        <p className="text-[13px] font-semibold text-ink">Check a password against a hash</p>
        <div className="mt-2 grid gap-3">
          <Field label="Hash">
            <input
              className="field font-mono text-[12px]"
              value={checkHash}
              onChange={(event) => {
                setCheckHash(event.target.value);
                setCheckResult(null);
              }}
              placeholder={mode === "bcrypt" ? "$2b$10$…" : "pbkdf2-sha256$…"}
              spellCheck={false}
              aria-label="Hash to check"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <Field label="Password">
              <input
                type="password"
                className="field font-mono text-sm"
                value={checkPassword}
                onChange={(event) => {
                  setCheckPassword(event.target.value);
                  setCheckResult(null);
                }}
                autoComplete="off"
                spellCheck={false}
                aria-label="Password to check"
              />
            </Field>
            <button
              type="button"
              className="btn"
              onClick={() => void verify()}
              disabled={checkBusy}
            >
              {checkBusy ? "Checking…" : "Check"}
            </button>
          </div>
        </div>

        {checkError ? (
          <div className="mt-3">
            <Note>{checkError}</Note>
          </div>
        ) : null}

        {checkResult !== null ? (
          <p
            className={
              checkResult
                ? "mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                : "mt-3 rounded-xl border border-red-600/25 bg-red-600/[0.07] px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300"
            }
          >
            {checkResult ? "The password matches the hash." : "The password does not match the hash."}
          </p>
        ) : null}
      </div>

      <div className="mt-4">
        <Note>
          bcrypt and PBKDF2 are slow on purpose. Cost 10 takes about 100 ms; each step up doubles
          that. A password typed here never leaves the page, but do not put a real password into a
          site you do not trust.
        </Note>
      </div>
    </div>
  );
}
