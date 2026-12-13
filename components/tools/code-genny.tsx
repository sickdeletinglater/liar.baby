"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Field, Note, Segmented, Slider, Stats } from "@/components/ui";
import {
  BARCODE_OPTIONS,
  BARCODE_TYPES,
  BWIP_BCID,
  barcodeError,
  barcodeIssue,
  filterBarcodeContent,
  type BarcodeType,
} from "@/lib/image/barcode";
import { downloadBlob } from "@/lib/utils";

type BarcodeEngine = {
  toCanvas: (canvas: HTMLCanvasElement, options: Record<string, unknown>) => void;
  toSVG: (options: Record<string, unknown>) => string;
};

const SAMPLES: Record<BarcodeType, string> = {
  microqr: "liar.baby",
  datamatrix: "LIAR-TOOL-0001",
  azteccode: "BOARDING PASS 7A",
  pdf417: "ID 1234 5678 90",
  code128: "ABC-12345",
  code39: "CODE39TEST",
  ean13: "5901234123457",
  upca: "012345678905",
};

const DEFAULT_PADDING: Record<BarcodeType, number> = {
  microqr: 2,
  datamatrix: 2,
  azteccode: 2,
  pdf417: 2,
  code128: 10,
  code39: 10,
  ean13: 11,
  upca: 9,
};

export default function BarcodeGenerator() {
  const [type, setType] = useState<BarcodeType>("datamatrix");
  const [content, setContent] = useState(SAMPLES.datamatrix);
  const [foreground, setForeground] = useState("#000000");
  const [background, setBackground] = useState("#ffffff");
  const [transparent, setTransparent] = useState(false);
  const [padding, setPadding] = useState(DEFAULT_PADDING.datamatrix);
  const [scale, setScale] = useState(4);
  const [numbers, setNumbers] = useState(true);
  const [format, setFormat] = useState<"PNG" | "SVG">("PNG");
  const [error, setError] = useState("");
  const [hasCode, setHasCode] = useState(false);
  const [engineReady, setEngineReady] = useState(false);

  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<BarcodeEngine | null>(null);

  useEffect(() => {
    let active = true;
    void import("bwip-js/browser")
      .then((module) => {
        if (!active) return;
        const loaded = (module as unknown as { default?: BarcodeEngine }).default;
        engine.current = loaded ?? (module as unknown as BarcodeEngine);
        setEngineReady(true);
      })
      .catch(() => {
        if (active)             setError("The barcode could not load.");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const target = canvas.current;
    if (!engineReady || !target) return;
    if (!content.trim()) {
      target.getContext("2d")?.clearRect(0, 0, target.width, target.height);
      setHasCode(false);
      setError("");
      return;
    }
    const issue = barcodeIssue(content, type);
    if (issue) {
      setHasCode(false);
      setError(issue);
      return;
    }

    const timer = window.setTimeout(() => {
      try {
        const options = {
          bcid: BWIP_BCID[type],
          text: content,
          scale,
          height: 18,
          includetext: numbers && BARCODE_TYPES[type].category === "1d",
          textxalign: "center",
          backgroundcolor: transparent ? "FFFFFF00" : background.slice(1),
          barcolor: foreground.slice(1),
          paddingwidth: padding,
          paddingheight: padding,
        };
        engine.current?.toCanvas(target, options);
        if (transparent) {
          const context = target.getContext("2d", { willReadFrequently: true });
          if (context) {
            const image = context.getImageData(0, 0, target.width, target.height);
            const red = Number.parseInt(background.slice(1, 3), 16);
            const green = Number.parseInt(background.slice(3, 5), 16);
            const blue = Number.parseInt(background.slice(5, 7), 16);
            for (let index = 0; index < image.data.length; index += 4) {
              if (
                Math.abs(image.data[index] - red) < 8 &&
                Math.abs(image.data[index + 1] - green) < 8 &&
                Math.abs(image.data[index + 2] - blue) < 8
              ) {
                image.data[index + 3] = 0;
              }
            }
            context.putImageData(image, 0, 0);
          }
        }
        setHasCode(true);
        setError("");
      } catch (cause) {
        setHasCode(false);
        setError(barcodeError(cause));
      }
    }, 120);

    return () => window.clearTimeout(timer);
  }, [
    background,
    content,
    engineReady,
    foreground,
    numbers,
    padding,
    scale,
    transparent,
    type,
  ]);

  function chooseType(next: BarcodeType) {
    const info = BARCODE_TYPES[next];
    setType(next);
    setPadding(DEFAULT_PADDING[next]);
    setContent((current) => filterBarcodeContent(current, next));
    setError("");
    if (info.category === "1d") setNumbers(true);
  }

  function download() {
    if (!canvas.current || !engine.current || !hasCode) return;
    const stem = `${type}-${Date.now()}`;
    if (format === "SVG") {
      try {
        const options = {
          bcid: BWIP_BCID[type],
          text: content,
          scale,
          height: 18,
          includetext: numbers && BARCODE_TYPES[type].category === "1d",
          textxalign: "center",
          backgroundcolor: transparent ? "FFFFFF00" : background.slice(1),
          barcolor: foreground.slice(1),
          paddingwidth: padding,
          paddingheight: padding,
        };
        const svg = engine.current.toSVG(options);
        downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${stem}.svg`);
      } catch (cause) {
        setError(barcodeError(cause));
      }
      return;
    }
    canvas.current.toBlob((blob) => {
      if (blob) downloadBlob(blob, `${stem}.png`);
    }, "image/png");
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[1fr_290px]">
        <div
          className={`flex min-h-80 items-center justify-center overflow-hidden rounded-2xl border border-line p-4 ${
            transparent ? "checker" : "bg-white"
          }`}
        >
          <canvas
            ref={canvas}
            aria-label="Barcode preview"
            className={`max-h-[420px] max-w-full ${hasCode ? "" : "hidden"}`}
          />
          {!hasCode ? (
            <p className="text-sm text-muted">Your barcode appears here.</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-4">
          <Field label="Barcode type">
            <select
              aria-label="Barcode type"
              className="field"
              value={type}
              onChange={(event) => chooseType(event.target.value as BarcodeType)}
            >
              {BARCODE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Content">
            <textarea
              aria-label="Barcode content"
              className="field min-h-24 resize-y font-mono text-xs"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder={BARCODE_TYPES[type].placeholder}
              spellCheck={false}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Color">
              <input
                type="color"
                aria-label="Barcode colour"
                className="h-9 w-full cursor-pointer rounded-lg border border-line bg-bg p-1"
                value={foreground}
                onChange={(event) => setForeground(event.target.value)}
              />
            </Field>
            <Field label="Background">
              <input
                type="color"
                aria-label="Barcode background"
                className="h-9 w-full cursor-pointer rounded-lg border border-line bg-bg p-1"
                value={background}
                disabled={transparent}
                onChange={(event) => setBackground(event.target.value)}
              />
            </Field>
          </div>

          <Check label="Transparent background" checked={transparent} onChange={setTransparent} />
          <Check
            label={BARCODE_TYPES[type].category === "1d" ? "Show numbers" : "Include readable text"}
            checked={numbers}
            onChange={setNumbers}
          />

          <Slider label="Padding" value={padding} min={0} max={24} onChange={setPadding} display={`${padding}`} />
          <Slider label="Scale" value={scale} min={1} max={10} onChange={setScale} display={`${scale}×`} />

          <div className="space-y-2">
            <span className="label">Download format</span>
            <Segmented
              label="Download format"
              value={format}
              onChange={setFormat}
              options={[
                { value: "PNG", label: "PNG" },
                { value: "SVG", label: "SVG" },
              ]}
            />
          </div>

          <div className="flex gap-2">
            <button type="button" className="btn flex-1" onClick={() => setContent(SAMPLES[type])}>
              Sample
            </button>
            <button type="button" className="btn flex-1" onClick={() => setContent("")}>
              Clear
            </button>
          </div>

          <button type="button" className="btn btn-primary w-full" disabled={!hasCode} onClick={download}>
            Download {format}
          </button>

          <Stats
            items={[
              { label: "type", value: BARCODE_TYPES[type].name },
              { label: "format", value: format },
              { label: "scale", value: `${scale}×` },
            ]}
          />
        </div>
      </div>

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
