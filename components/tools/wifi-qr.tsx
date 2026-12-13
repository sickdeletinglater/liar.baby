"use client";

import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { useMemo, useRef, useState } from "react";
import { Check, CopyButton, Field, Segmented } from "@/components/ui";
import { downloadQrCanvas, downloadQrSvg } from "@/lib/dev/qr-download";
import { wifiPayload, type WifiNetwork } from "@/lib/dev/qr-payload";

type Security = WifiNetwork["security"];

const SECURITY: { value: Security; label: string }[] = [
  { value: "WPA", label: "WPA/WPA2" },
  { value: "WEP", label: "WEP" },
  { value: "nopass", label: "Open" },
];

export default function WifiQr() {
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [security, setSecurity] = useState<Security>("WPA");
  const [hidden, setHidden] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const payload = useMemo(
    () => wifiPayload({ ssid, password, security, hidden }),
    [ssid, password, security, hidden],
  );

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-4">
          <Field label="Network name (SSID)">
            <input
              className="field"
              value={ssid}
              onChange={(event) => setSsid(event.target.value)}
              placeholder="My network"
              autoComplete="off"
              spellCheck={false}
            />
          </Field>

          <Field label="Password" hint={security === "nopass" ? "not needed for an open network" : ""}>
            <input
              className="field font-mono text-sm"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Network password"
              autoComplete="off"
              spellCheck={false}
              disabled={security === "nopass"}
            />
          </Field>

          <div className="flex flex-wrap items-center gap-4">
            <Segmented label="Security" value={security} onChange={setSecurity} options={SECURITY} />
            <Check label="Hidden network" checked={hidden} onChange={setHidden} />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn px-2.5 py-1 text-xs"
              disabled={!payload}
              onClick={() => downloadQrCanvas(canvasRef.current, "wifi-qr.png")}
            >
              Download PNG
            </button>
            <button
              type="button"
              className="btn px-2.5 py-1 text-xs"
              disabled={!payload}
              onClick={() => downloadQrSvg(svgRef.current, "wifi-qr.svg")}
            >
              Download SVG
            </button>
            <CopyButton value={payload} label="Copy payload" />
          </div>

          <div>
            <span className="label">Payload</span>
            <code className="mt-1 block break-all rounded-lg border border-line bg-bg p-2 font-mono text-[11px] text-muted">
              {payload || "Add a network name to build the payload."}
            </code>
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
                  aria-label="Wi-Fi QR code"
                />
              </div>
              <div className="hidden">
                <QRCodeSVG ref={svgRef} value={payload} size={512} level="M" marginSize={2} />
              </div>
            </>
          ) : (
            <p className="rounded-xl border border-line bg-bg px-4 py-10 text-center text-xs text-muted">
              The code appears here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
