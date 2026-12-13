"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Field, Note, Stats } from "@/components/ui";
import { fingerprints, readInput } from "@/lib/dev/x509";

const SAMPLE = `-----BEGIN CERTIFICATE-----
MIID3zCCAsegAwIBAgIGChssPU5fMA0GCSqGSIb3DQEBCwUAMD4xCzAJBgNVBAYT
AkdCMRQwEgYDVQQKDAtEZWxwaGkgVGVzdDEZMBcGA1UEAwwQRGVscGhpIFRlc3Qg
Um9vdDAeFw0yNjAxMDEwMDAwMDBaFw0zNjAxMDExMjAwMDBaMEcxCzAJBgNVBAYT
AkdCMRAwDgYDVQQIDAdFbmdsYW5kMQ8wDQYDVQQKDAZEZWxwaGkxFTATBgNVBAMM
DGRlbHBoaS50b29sczBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABNshqtvs8WBO
Mbi3hDHzP/QUZIv9GkQmCgyZ8jy1LUo/ld7qisWEcUhaYlqGtn6YJgiVPc1kJ8MA
0T20QgHfvSCjggGjMIIBnzAMBgNVHRMBAf8EAjAAMA4GA1UdDwEB/wQEAwIFoDAd
BgNVHSUEFjAUBggrBgEFBQcDAQYIKwYBBQUHAwIwaQYDVR0RBGIwYIIMZGVscGhp
LnRvb2xzgg4qLmRlbHBoaS50b29sc4cEwAACB4cQIAENuAAAAAAAAAAAAAAAAYER
cnVieUBkZWxwaGkudG9vbHOGFWh0dHBzOi8vZGVscGhpLnRvb2xzLzAdBgNVHQ4E
FgQUCVMpzD3kvFKHS31fc+Heo1MISWIwHwYDVR0jBBgwFoAUfZ5GKBI3mTUPHD0e
nH4N7oAglogwMQYDVR0fBCowKDAmoCSgIoYgaHR0cDovL2NybC5kZWxwaGkudG9v
bHMvcm9vdC5jcmwwXgYIKwYBBQUHAQEEUjBQMCQGCCsGAQUFBzABhhhodHRwOi8v
b2NzcC5kZWxwaGkudG9vbHMwKAYIKwYBBQUHMAKGHGh0dHA6Ly9kZWxwaGkudG9v
bHMvcm9vdC5jcnQwIgYDVR0gBBswGTAIBgZngQwBAgEwDQYLKwYBBAGC3xMBAQEw
DQYJKoZIhvcNAQELBQADggEBAFSq6ke2uW4icIIYHTCQrATHQQWeX8m55Yrw7Il8
G+iA/xQmwmMiFa2yfVf1Dcu0fl2P1WPIc20e0vPEOh+gNrGAmEfMtFfgMmG5iSXN
L8/2b0OMATK9d5dPtP/kzWQv9QbtzU6fPBbTlklaiNWCog/hEsRN7St5Gce9x5sU
rLaLNs95DUt7mIiDeigUMwxNHYQ8qkbDWPQb1/WdlfBOgcqruPonYyeNMCR7en9U
G0Pf4Zmw43ZONd/YeyRxS2XzGEQYPwmNUXcWLQkYjRU265A75KRjajdgfQ0NlCgR
pAnaoEgRTUv3CGU1UjshY67ZPYGFA691KIOT/kGiWYXBen0=
-----END CERTIFICATE-----`;

type Prints = { sha1: string; sha256: string } | null;

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd className="mt-1 break-words text-sm leading-relaxed text-ink/90">{children}</dd>
    </div>
  );
}

const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function CertDecoder() {
  const [text, setText] = useState("");
  const [prints, setPrints] = useState<Prints[]>([]);
  const blocks = useMemo(() => readInput(text), [text]);

  useEffect(() => {
    let active = true;
    Promise.all(
      blocks.map((block) => (block.cert ? fingerprints(block.cert.der) : Promise.resolve(null))),
    )
      .then((next) => {
        if (active) setPrints(next);
      })
      .catch(() => {
        if (active) setPrints(blocks.map(() => null));
      });
    return () => {
      active = false;
    };
  }, [blocks]);

  const now = new Date();
  const certificates = blocks.filter((block) => block.cert).length;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            onClick={() => setText(SAMPLE)}
          >
            Sample
          </button>
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            disabled={!text}
            onClick={() => setText("")}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-5">
        <Field label="Certificate or request" hint="one or many">
          <textarea
            className="field min-h-48 resize-y font-mono text-[11px] leading-relaxed"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={"-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"}
            aria-label="Certificate or request"
            spellCheck={false}
          />
        </Field>
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "blocks", value: String(blocks.length) },
            { label: "certificates", value: String(certificates) },
          ]}
        />
      </div>

      {blocks.length ? (
        <div className="mt-5 space-y-6">
          {blocks.map((block, index) => {
            if (!block.cert) {
              return (
                <div key={`${block.start}-${block.end}`}>
                  <Note>{block.error}</Note>
                </div>
              );
            }

            const cert = block.cert;
            const print = prints[index] ?? null;
            const validity =
              cert.notBefore && cert.notAfter
                ? now < cert.notBefore
                  ? "Not yet valid"
                  : now > cert.notAfter
                    ? "Expired"
                    : "Valid"
                : "";
            const heading =
              cert.kind === "request"
                ? "Certificate request"
                : cert.issuer === cert.subject
                  ? "Self-signed certificate"
                  : "Certificate";

            return (
              <section
                key={`${block.start}-${block.end}`}
                className="border-t border-line pt-5 first:border-0 first:pt-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-medium text-ink">
                    {heading} {blocks.length > 1 ? `#${index + 1}` : ""}
                  </h2>
                  {validity ? (
                    <span
                      className={
                        validity === "Valid"
                          ? "font-mono text-[10px] uppercase tracking-widest text-emerald-300"
                          : "font-mono text-[10px] uppercase tracking-widest text-red-300"
                      }
                    >
                      {validity}
                    </span>
                  ) : null}
                </div>

                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Detail label="Subject">{cert.subject || "—"}</Detail>
                  {cert.issuer ? <Detail label="Issuer">{cert.issuer}</Detail> : null}
                  {cert.kind === "certificate" && cert.notBefore && cert.notAfter ? (
                    <Detail label="Valid from">
                      {dateFormat.format(cert.notBefore)}
                      <br />
                      <span className="text-muted">to</span> {dateFormat.format(cert.notAfter)}
                    </Detail>
                  ) : null}
                  <Detail label="Serial">{cert.serial ?? "—"}</Detail>
                  <Detail label="Public key">{cert.key}</Detail>
                  <Detail label="Signature">{cert.signature}</Detail>
                  {print ? (
                    <Detail label="SHA-256">
                      <span className="break-all font-mono text-[11px]">{print.sha256}</span>
                    </Detail>
                  ) : null}
                  {print ? (
                    <Detail label="SHA-1">
                      <span className="break-all font-mono text-[11px]">{print.sha1}</span>
                    </Detail>
                  ) : null}
                </dl>

                {cert.names.length ? (
                  <div className="mt-4">
                    <span className="label">Alternative names</span>
                    <div className="mt-1 space-y-1">
                      {cert.names.map((line, at) => (
                        <p key={`${line.label}-${at}`} className="text-xs text-ink/90">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                            {line.label}
                          </span>{" "}
                          <span className="break-all">{line.value}</span>
                        </p>
                      ))}
                    </div>
                  </div>
                ) : null}

                {cert.extensions.length ? (
                  <div className="mt-4">
                    <span className="label">Extensions</span>
                    <div className="mt-1 space-y-1.5">
                      {cert.extensions.map((extension, at) => (
                        <div key={`${extension.name}-${at}`} className="text-xs">
                          <p className="text-ink/90">
                            {extension.name}
                            {extension.critical ? (
                              <span className="ml-1 font-mono text-[9px] uppercase tracking-wider text-red-300">
                                critical
                              </span>
                            ) : null}
                          </p>
                          <p className="break-words font-mono text-[10px] leading-relaxed text-muted">
                            {extension.values.join(", ") || "present"}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      ) : (
        <p className="mt-5 rounded-xl border border-line bg-bg px-4 py-5 text-sm leading-relaxed text-muted">
          Paste a certificate or request to start.
        </p>
      )}
    </div>
  );
}
