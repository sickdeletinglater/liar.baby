"use client";

import { useEffect, useState } from "react";
import { Check, CopyButton, DropZone, Field, Slider, Stats } from "@/components/ui";
import { IMAGE_ACCEPT, canvasFrom } from "@/lib/image/canvas";
import { luminance } from "@/lib/image/pixels";
import { useImageSource } from "@/lib/image/source";
import { baseName, downloadText } from "@/lib/utils";

const charsets = {
  classic: " .:-=+*#%@",
  blocks: " ░▒▓█",
  minimal: " .*#",
  dots: " ·•●",
} as const;

type Charset = keyof typeof charsets;

export default function ImageToAscii() {
  const { source, bitmap, error, load, clear } = useImageSource();
  const [width, setWidth] = useState(100);
  const [charset, setCharset] = useState<Charset>("classic");
  const [invert, setInvert] = useState(false);
  const [art, setArt] = useState("");

  useEffect(() => {
    const image = bitmap.current;
    if (!image) {
      setArt("");
      return;
    }
    const canvas = canvasFrom(image, width);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const characters = charsets[charset];
    const lines: string[] = [];
    for (let y = 0; y < canvas.height; y += 2) {
      let line = "";
      for (let x = 0; x < canvas.width; x++) {
        const index = (y * canvas.width + x) * 4;
        const brightness = luminance(data[index], data[index + 1], data[index + 2]) / 255;
        const value = invert ? 1 - brightness : brightness;
        const slot = Math.min(characters.length - 1, Math.round(value * (characters.length - 1)));
        line += characters[slot];
      }
      lines.push(line.replace(/\s+$/, ""));
    }
    setArt(lines.join("\n"));
  }, [source, width, charset, invert, bitmap]);

  const rows = art ? art.split("\n").length : 0;

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept={IMAGE_ACCEPT}
        onFiles={(files) => void load(files[0])}
        compact={Boolean(source)}
        title="Drop an image or paste here"
        hint="PNG, JPG, WebP"
      />

      {source ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
          <div className="min-h-80 overflow-auto rounded-lg border border-line bg-bg p-3">
            <pre
              className="whitespace-pre font-mono text-[9px] leading-[0.95] text-ink"
              aria-label="ASCII art"
            >
              {art}
            </pre>
          </div>

          <div className="flex flex-col gap-5">
            <Field label="Character set">
              <select
                className="field"
                value={charset}
                onChange={(event) => setCharset(event.target.value as Charset)}
              >
                <option value="classic">Classic (@%#*)</option>
                <option value="blocks">Blocks</option>
                <option value="dots">Dots</option>
                <option value="minimal">Minimal</option>
              </select>
            </Field>

            <Slider
              label="Width"
              value={width}
              min={40}
              max={240}
              step={4}
              onChange={setWidth}
              display={`${width} chars`}
            />

            <Check label="Invert brightness" checked={invert} onChange={setInvert} />

            <div className="rounded-md border border-line bg-bg p-3">
              <Stats
                items={[
                  { label: "columns", value: String(width) },
                  { label: "lines", value: String(rows) },
                  { label: "chars", value: String(art.length) },
                ]}
              />
            </div>

            <div className="mt-auto space-y-2">
              <CopyButton value={art} label="Copy ASCII" className="w-full" />
              <button
                type="button"
                className="btn btn-primary w-full"
                disabled={!art}
                onClick={() => downloadText(art, `${baseName(source.name)}-ascii.txt`)}
              >
                Download .txt
              </button>
              <button type="button" className="btn w-full" onClick={clear}>
                Start over
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {error ? <p className="mt-4 text-sm text-red-500">{error}</p> : null}
    </div>
  );
}
