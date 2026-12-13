"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Field, Segmented, Slider, Stats } from "@/components/ui";
import { canvasToBlob } from "@/lib/image/canvas";
import { drawLargeType, largeThemes } from "@/lib/typography/large-type";
import { cn, downloadBlob } from "@/lib/utils";

export default function LargeType() {
  const [text, setText] = useState("LIAR");
  const [theme, setTheme] = useState(0);
  const [textColor, setTextColor] = useState(largeThemes[0]!.text);
  const [background, setBackground] = useState(largeThemes[0]!.background);
  const [size, setSize] = useState(0);
  const [padding, setPadding] = useState(72);
  const [align, setAlign] = useState<"left" | "center" | "right">("center");
  const [uppercase, setUppercase] = useState(true);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvas.current) return;
    drawLargeType(canvas.current, {
      text,
      textColor,
      background,
      size,
      padding,
      align,
      uppercase,
    });
  }, [text, textColor, background, size, padding, align, uppercase]);

  function applyTheme(index: number) {
    const next = largeThemes[index];
    if (!next) return;
    setTheme(index);
    setTextColor(next.text);
    setBackground(next.background);
  }

  async function download() {
    if (!canvas.current) return;
    const blob = await canvasToBlob(canvas.current, "image/png");
    downloadBlob(blob, "large-type.png");
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
        <div className="space-y-4">
          <Field label="Text" hint={`${text.length} characters`}>
            <textarea
              className="field min-h-24 resize-y text-base"
              value={text}
              onChange={(event) => setText(event.target.value)}
              aria-label="Poster text"
            />
          </Field>
          <div className="overflow-hidden rounded-xl border border-line">
            <canvas
              ref={canvas}
              width={1200}
              height={800}
              className="block aspect-[3/2] w-full"
              aria-label="Large type preview"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Stats
              items={[
                { label: "size", value: `1200×800` },
                { label: "type", value: size === 0 ? "auto" : `${size}px` },
                { label: "png", value: "ready" },
              ]}
            />
            <button type="button" className="btn btn-primary" onClick={() => void download()}>
              Download PNG
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <span className="label">Theme</span>
            <div className="grid grid-cols-2 gap-2">
              {largeThemes.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => applyTheme(index)}
                  aria-pressed={theme === index}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-xs transition-colors",
                    theme === index
                      ? "border-accent text-ink"
                      : "border-line text-muted hover:border-line-strong hover:text-ink",
                  )}
                >
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-white/10 text-[10px] font-bold"
                    style={{ background: item.background, color: item.text }}
                  >
                    Aa
                  </span>
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Text colour">
              <input
                type="color"
                className="h-9 w-full cursor-pointer rounded-lg border border-line bg-bg p-1"
                value={textColor}
                onChange={(event) => setTextColor(event.target.value)}
                aria-label="Text colour"
              />
            </Field>
            <Field label="Background">
              <input
                type="color"
                className="h-9 w-full cursor-pointer rounded-lg border border-line bg-bg p-1"
                value={background}
                onChange={(event) => setBackground(event.target.value)}
                aria-label="Background colour"
              />
            </Field>
          </div>

          <Slider
            label="Text size"
            value={size}
            min={0}
            max={420}
            step={4}
            onChange={setSize}
            display={size === 0 ? "Auto" : `${size}px`}
          />
          <Slider
            label="Padding"
            value={padding}
            min={24}
            max={160}
            step={8}
            onChange={setPadding}
            display={`${padding}px`}
          />

          <div className="space-y-2">
            <span className="label">Alignment</span>
            <Segmented
              label="Alignment"
              value={align}
              onChange={setAlign}
              options={[
                { value: "left", label: "Left" },
                { value: "center", label: "Center" },
                { value: "right", label: "Right" },
              ]}
            />
          </div>

          <Check label="Upper case" checked={uppercase} onChange={setUppercase} />
        </div>
      </div>

    </div>
  );
}
