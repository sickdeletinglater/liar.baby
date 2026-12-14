"use client";

import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";

type Algorithm = "SHA-1" | "SHA-256" | "SHA-512";

const ALGORITHMS: { value: Algorithm; label: string }[] = [
  { value: "SHA-1", label: "SHA-1" },
  { value: "SHA-256", label: "SHA-256" },
  { value: "SHA-512", label: "SHA-512" },
];

const DIGITS: { value: "6" | "8"; label: string }[] = [
  { value: "6", label: "6 digits" },
  { value: "8", label: "8 digits" },
];

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Decode(input: string): Uint8Array<ArrayBuffer> {
  const clean = input.toUpperCase().replace(/[\s-=]/g, "");
  if (!clean) throw new Error("Type the secret key first.");
  if (/[^A-Z2-7]/.test(clean)) throw new Error("The secret has a character that base32 does not allow.");

  const out: number[] = [];
  let bits = 0;
  let value = 0;
  for (const char of clean) {
    value = (value << 5) | ALPHABET.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
      value &= (1 << bits) - 1;
    }
  }
  if (!out.length) throw new Error("The secret is too short.");
  return new Uint8Array(out);
}

async function totp(
  key: Uint8Array<ArrayBuffer>,
  counter: number,
  digits: number,
  hash: string,
): Promise<string> {
  const buffer = new ArrayBuffer(8);
  const view = new DataView(buffer);
  view.setUint32(0, Math.floor(counter / 2 ** 32));
  view.setUint32(4, counter >>> 0);

  const cryptoKey = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", cryptoKey, buffer));

  const offset = mac[mac.length - 1] & 0x0f;
  const number =
    ((mac[offset] & 0x7f) << 24) |
    (mac[offset + 1] << 16) |
    (mac[offset + 2] << 8) |
    mac[offset + 3];

  return String(number % 10 ** digits).padStart(digits, "0");
}

function clampPeriod(value: number) {
  return Number.isFinite(value) ? Math.min(300, Math.max(10, Math.round(value))) : 30;
}

function readParams() {
  const fallback = { secret: "", digits: "6" as "6" | "8", period: 30, algorithm: "SHA-1" as Algorithm };
  if (typeof window === "undefined") return fallback;

  const params = new URLSearchParams(window.location.search);
  const rawPeriod = params.get("period")?.trim() ?? "";
  const name = (params.get("algorithm") ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const match = ALGORITHMS.find((item) => item.value.toLowerCase().replace(/[^a-z0-9]/g, "") === name);

  return {
    secret: (params.get("key") ?? "").trim(),
    digits: params.get("digits") === "8" ? ("8" as const) : ("6" as const),
    period: rawPeriod ? clampPeriod(Number(rawPeriod)) : fallback.period,
    algorithm: match?.value ?? fallback.algorithm,
  };
}

export default function TotpGenerator() {
  const [initial] = useState(readParams);
  const [secret, setSecret] = useState(initial.secret);
  const [digits, setDigits] = useState<"6" | "8">(initial.digits);
  const [period, setPeriod] = useState(initial.period);
  const [algorithm, setAlgorithm] = useState<Algorithm>(initial.algorithm);
  const [now, setNow] = useState(() => Date.now());
  const [codes, setCodes] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const link = useMemo(() => {
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams({
      key: secret.trim(),
      digits,
      algorithm: algorithm.toLowerCase().replace("-", ""),
      period: String(period),
    });
    return `${window.location.origin}/tools/totp-generator?${params.toString()}`;
  }, [secret, digits, algorithm, period]);

  useEffect(() => {
    if (!link || window.location.pathname !== "/tools/totp-generator") return;
    const target = secret.trim() ? link : link.split("?")[0];
    if (window.location.href !== target) window.history.replaceState(null, "", target);
  }, [link, secret]);

  const size = Number(digits);
  const step = Math.floor(now / 1000 / period);
  const remaining = period - (Math.floor(now / 1000) % period);
  const decode = useMemo(() => {
    try {
      return { key: base32Decode(secret) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "The secret is not valid." };
    }
  }, [secret]);

  useEffect(() => {
    const key = decode.key;
    if (!key) {
      setCodes([]);
      return;
    }

    let alive = true;
    setFailed(false);
    Promise.all([0, 1, 2, 3].map((index) => totp(key, step + index, size, algorithm)))
      .then((list) => {
        if (alive) setCodes(list);
      })
      .catch(() => {
        if (alive) {
          setCodes([]);
          setFailed(true);
        }
      });

    return () => {
      alive = false;
    };
  }, [decode, step, size, algorithm]);

  const otpauth = useMemo(() => {
    if (!decode.key) return "";
    const params = new URLSearchParams({
      secret: secret.toUpperCase().replace(/[\s-=]/g, ""),
      digits,
      period: String(period),
      algorithm: algorithm.replace("-", ""),
      issuer: "liar.baby",
    });
    return `otpauth://totp/${encodeURIComponent(`liar.baby:${secret.toUpperCase().replace(/[\s-=]/g, "")}`)}?${params.toString()}`;
  }, [decode, secret, digits, period, algorithm]);

  const current = codes[0] ?? "";
  const shown = current ? `${current.slice(0, Math.ceil(size / 2))} ${current.slice(Math.ceil(size / 2))}` : "";
  const percent = Math.round((remaining / period) * 100);

  return (
    <div className="card p-5 sm:p-6">
      <Field label="Secret key" hint="base32">
        <div className="relative">
          <input
            type={hidden ? "password" : "text"}
            className="field pr-16 font-mono text-[13px]"
            value={secret}
            onChange={(event) => setSecret(event.target.value)}
            placeholder="JBSWY3DPEHPK3PXP"
            autoComplete="off"
            spellCheck={false}
            aria-label="Secret key"
          />
          <button
            type="button"
            className="btn-ghost absolute top-1/2 right-1 -translate-y-1/2 px-2 py-1 text-[11px]"
            onClick={() => setHidden((value) => !value)}
            disabled={!secret}
          >
            {hidden ? "Show" : "Hide"}
          </button>
        </div>
      </Field>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <div className="space-y-1.5">
          <span className="label">Digits</span>
          <Segmented label="Digits" value={digits} onChange={setDigits} options={DIGITS} />
        </div>
        <div className="space-y-1.5">
          <span className="label">Algorithm</span>
          <Segmented label="Algorithm" value={algorithm} onChange={setAlgorithm} options={ALGORITHMS} />
        </div>
        <Field label="Period" hint="seconds" className="w-24">
          <input
            type="number"
            className="field"
            min={10}
            max={300}
            value={period}
            onChange={(event) => setPeriod(clampPeriod(Number(event.target.value)))}
            aria-label="Period in seconds"
          />
        </Field>
        <div className="flex items-end gap-2">
          <CopyButton
            value={decode.key ? link : ""}
            label="Copy link"
            className="btn-ghost px-2.5 py-1.5 text-[12px]"
          />
          <button
            type="button"
            className="btn-ghost px-2.5 py-1.5 text-[12px]"
            onClick={() => setSecret("")}
            disabled={!secret}
          >
            Clear link
          </button>
        </div>
      </div>

      {decode.error && secret ? (
        <div className="mt-4">
          <Note>{decode.error}</Note>
        </div>
      ) : null}

      {failed ? (
        <div className="mt-4">
          <Note>This browser did not make a code. Use a newer browser on a secure connection.</Note>
        </div>
      ) : null}

      <div className="mt-5 rounded-xl border border-line bg-panel p-4">
        {current ? (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-[28px] leading-none tracking-[0.12em] text-ink">{shown}</p>
              <CopyButton value={current} label="Copy" className="btn-ghost px-2.5 py-1 text-[12px]" />
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-sunken)]">
              <div
                className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-1000 ease-linear"
                style={{ width: `${percent}%` }}
              />
            </div>
            <Stats
              items={[
                { label: "next in", value: `${remaining}s` },
                { label: "period", value: `${period}s` },
              ]}
            />
          </>
        ) : (
          <p className="py-3 text-center text-xs text-muted">
            Type a base32 secret to get the current code.
          </p>
        )}
      </div>

      {codes.length > 1 ? (
        <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
          {codes.slice(1).map((code, index) => (
            <li key={`${index}-${code}`} className="flex items-center gap-3 px-3 py-2">
              <span className="w-24 shrink-0 text-[11px] uppercase tracking-wide text-muted">
                {index + 1 === 1 ? "Next" : `In ${index + 1} periods`}
              </span>
              <code className="min-w-0 flex-1 font-mono text-[13px] text-ink">{code}</code>
              <CopyButton value={code} label="Copy" className="btn-ghost px-2 py-1 text-[11px]" />
            </li>
          ))}
        </ul>
      ) : null}

      {otpauth ? (
        <div className="mt-3 flex flex-wrap items-center gap-4 rounded-xl border border-line bg-bg p-4">
          <div className="rounded-lg bg-white p-2">
            <QRCodeSVG value={otpauth} size={104} marginSize={0} level="M" title="TOTP setup QR" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-ink">Add to an authenticator app</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
              Scan the code, or copy the setup link. Both stay in this tab.
            </p>
            <CopyButton
              value={otpauth}
              label="Copy setup link"
              className="btn-ghost mt-2 px-2.5 py-1 text-[11.5px]"
            />
          </div>
        </div>
      ) : null}

      <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
        The code is a six or eight digit number. Your password is not the code, so a stolen code
        works for one period only. The clock on this device must be close to real time. Copy link
        puts the key, digits, algorithm and period in the link, so the key stays in your history.
      </p>
    </div>
  );
}
