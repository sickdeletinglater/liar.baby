"use client";

import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { useMemo, useRef, useState } from "react";
import { CopyButton, Field } from "@/components/ui";
import { downloadQrCanvas, downloadQrSvg } from "@/lib/dev/qr-download";
import { vcardPayload } from "@/lib/dev/qr-payload";

export default function VcardQr() {
  const [card, setCard] = useState({
    name: "",
    org: "",
    title: "",
    phone: "",
    email: "",
    website: "",
    address: "",
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const payload = useMemo(() => vcardPayload(card), [card]);

  function set(key: keyof typeof card, value: string) {
    setCard((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <input
              className="field"
              value={card.name}
              onChange={(event) => set("name", event.target.value)}
              placeholder="Ada Lovelace"
              autoComplete="off"
            />
          </Field>
          <Field label="Organisation">
            <input
              className="field"
              value={card.org}
              onChange={(event) => set("org", event.target.value)}
              placeholder="Analytical Engines"
              autoComplete="off"
            />
          </Field>
          <Field label="Job title">
            <input
              className="field"
              value={card.title}
              onChange={(event) => set("title", event.target.value)}
              placeholder="Mathematician"
              autoComplete="off"
            />
          </Field>
          <Field label="Phone">
            <input
              className="field"
              value={card.phone}
              onChange={(event) => set("phone", event.target.value)}
              placeholder="+1 555 0100"
              inputMode="tel"
              autoComplete="off"
            />
          </Field>
          <Field label="Email">
            <input
              className="field"
              value={card.email}
              onChange={(event) => set("email", event.target.value)}
              placeholder="ada@example.com"
              inputMode="email"
              autoComplete="off"
            />
          </Field>
          <Field label="Website">
            <input
              className="field"
              value={card.website}
              onChange={(event) => set("website", event.target.value)}
              placeholder="https://example.com"
              autoComplete="off"
            />
          </Field>
          <Field label="Address" className="sm:col-span-2">
            <input
              className="field"
              value={card.address}
              onChange={(event) => set("address", event.target.value)}
              placeholder="12 Analytical Way, London"
              autoComplete="off"
            />
          </Field>

          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button
              type="button"
              className="btn px-2.5 py-1 text-xs"
              disabled={!payload}
              onClick={() => downloadQrCanvas(canvasRef.current, "contact-qr.png")}
            >
              Download PNG
            </button>
            <button
              type="button"
              className="btn px-2.5 py-1 text-xs"
              disabled={!payload}
              onClick={() => downloadQrSvg(svgRef.current, "contact-qr.svg")}
            >
              Download SVG
            </button>
            <CopyButton value={payload} label="Copy vCard" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-3">
          {payload ? (
            <>
              <div className="rounded-2xl border border-line bg-white p-3">
                <QRCodeCanvas
                  ref={canvasRef}
                  value={payload}
                  size={208}
                  level="M"
                  marginSize={2}
                  aria-label="Contact QR code"
                />
              </div>
              <div className="hidden">
                <QRCodeSVG ref={svgRef} value={payload} size={512} level="M" marginSize={2} />
              </div>
            </>
          ) : (
            <p className="rounded-xl border border-line bg-bg px-4 py-10 text-center text-xs text-muted">
              Add a name to build the card.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
