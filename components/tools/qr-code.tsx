"use client";

import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { useRef, useState } from "react";
import { CopyButton, Field, Segmented, Slider } from "@/components/ui";
import { downloadBlob, downloadText } from "@/lib/utils";

type Level = "L" | "M" | "Q" | "H";

export default function QrCode() {
  const [text, setText] = useState("https://liar.baby");
  const [level, setLevel] = useState<Level>("M");
  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(4);
  const [foreground, setForeground] = useState("#0a0a0a");
  const [background, setBackground] = useState("#ffffff");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const tooLong = text.length > 600;

  function downloadPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, "qr-code.png");
    }, "image/png");
  }

  function downloadSvg() {
    const svg = svgRef.current;
    if (!svg) return;
    const source = new XMLSerializer().serializeToString(svg);
    downloadText(`<?xml version="1.0" encoding="UTF-8"?>\n${source}`, "qr-code.svg", "image/svg+xml");
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-4">
          <Field label="Content" hint={`${text.length}/600`}>
            <textarea
              className="field min-h-28 resize-y font-mono text-sm leading-relaxed"
              value={text}
              spellCheck={false}
              maxLength={600}
              onChange={(event) => setText(event.target.value)}
              placeholder="https://example.com, text, email, phone…"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Foreground">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Foreground color"
                  value={foreground}
                  onChange={(event) => setForeground(event.target.value)}
                  className="h-9 w-10 cursor-pointer rounded border border-line bg-bg p-1"
                />
                <input
                  className="field font-mono text-xs uppercase"
                  value={foreground}
                  onChange={(event) => setForeground(event.target.value)}
                  aria-label="Foreground hex"
                />
              </div>
            </Field>
            <Field label="Background">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Background color"
                  value={background}
                  onChange={(event) => setBackground(event.target.value)}
                  className="h-9 w-10 cursor-pointer rounded border border-line bg-bg p-1"
                />
                <input
                  className="field font-mono text-xs uppercase"
                  value={background}
                  onChange={(event) => setBackground(event.target.value)}
                  aria-label="Background hex"
                />
              </div>
            </Field>
          </div>

          <div className="space-y-2">
            <span className="label">Recovery</span>
            <Segmented
              label="Recovery"
              value={level}
              onChange={setLevel}
              options={[
                { value: "L", label: "Low" },
                { value: "M", label: "Medium" },
                { value: "Q", label: "High" },
                { value: "H", label: "Max" },
              ]}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Slider
              label="Size"
              value={size}
              min={128}
              max={1024}
              step={32}
              onChange={setSize}
              display={`${size} px`}
            />
            <Slider
              label="Margin"
              value={margin}
              min={0}
              max={8}
              onChange={setMargin}
              display={`${margin}`}
            />
          </div>

        </div>

        <div className="flex min-w-0 flex-col items-center justify-start gap-4">
          <div className="w-full rounded-lg border border-line bg-panel-2 p-5">
            {text && !tooLong ? (
              <div className="overflow-hidden rounded bg-white p-2">
                <QRCodeCanvas
                  ref={canvasRef}
                  value={text}
                  size={size}
                  level={level}
                  marginSize={margin}
                  fgColor={foreground}
                  bgColor={background}
                  title="QR code preview"
                  className="h-auto! w-full! max-w-full"
                />
              </div>
            ) : (
              <p className="flex min-h-52 items-center justify-center text-center text-sm text-muted">
                {tooLong ? "Shorten the content to 600 characters or less." : "Type content to build a code."}
              </p>
            )}
            <div className="hidden">
              <QRCodeSVG
                ref={svgRef}
                value={text || " "}
                size={size}
                level={level}
                marginSize={margin}
                fgColor={foreground}
                bgColor={background}
              />
            </div>
          </div>

          <div className="grid w-full gap-2">
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={downloadPng}
              disabled={!text || tooLong}
            >
              Download PNG
            </button>
            <button
              type="button"
              className="btn w-full"
              onClick={downloadSvg}
              disabled={!text || tooLong}
            >
              Download SVG
            </button>
            <CopyButton value={text} label="Copy" className="w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
