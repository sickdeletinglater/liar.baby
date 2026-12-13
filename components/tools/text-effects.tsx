"use client";

import { useState, type CSSProperties } from "react";
import { Check, CopyButton, Field, Slider } from "@/components/ui";

type Shadow = {
  enabled: boolean;
  x: number;
  y: number;
  blur: number;
  color: string;
};

const INITIAL_FIRST: Shadow = { enabled: true, x: 0, y: 2, blur: 8, color: "#000000" };
const INITIAL_SECOND: Shadow = { enabled: false, x: 0, y: 0, blur: 18, color: "#ff6a4d" };

export default function TextEffects() {
  const [text, setText] = useState("Small tools");
  const [size, setSize] = useState(48);
  const [spacing, setSpacing] = useState(0);
  const [background, setBackground] = useState("#111111");
  const [color, setColor] = useState("#f4f4f2");
  const [first, setFirst] = useState(INITIAL_FIRST);
  const [second, setSecond] = useState(INITIAL_SECOND);
  const [outline, setOutline] = useState({ enabled: false, width: 1, color: "#ff6a4d" });
  const [gradient, setGradient] = useState({ enabled: false, from: "#ff6a4d", to: "#8fd0b2" });

  const shadows = [first, second]
    .filter((shadow) => shadow.enabled)
    .map((shadow) => `${shadow.x}px ${shadow.y}px ${shadow.blur}px ${shadow.color}`);

  const preview: CSSProperties = {
    fontSize: `${size}px`,
    lineHeight: 1.15,
    letterSpacing: `${spacing}px`,
    color,
  };
  if (shadows.length) preview.textShadow = shadows.join(", ");
  if (outline.enabled) preview.WebkitTextStroke = `${outline.width}px ${outline.color}`;
  if (gradient.enabled) {
    preview.backgroundImage = `linear-gradient(90deg, ${gradient.from}, ${gradient.to})`;
    preview.WebkitBackgroundClip = "text";
    preview.backgroundClip = "text";
    preview.WebkitTextFillColor = "transparent";
    preview.color = "transparent";
  }

  const css = [
    `font-size: ${size}px;`,
    `letter-spacing: ${spacing}px;`,
    gradient.enabled ? "color: transparent;" : `color: ${color};`,
    shadows.length ? `text-shadow: ${shadows.join(", ")};` : null,
    outline.enabled ? `-webkit-text-stroke: ${outline.width}px ${outline.color};` : null,
    gradient.enabled ? `background-image: linear-gradient(90deg, ${gradient.from}, ${gradient.to});` : null,
    gradient.enabled ? "-webkit-background-clip: text;" : null,
    gradient.enabled ? "background-clip: text;" : null,
    gradient.enabled ? "-webkit-text-fill-color: transparent;" : null,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <div
        className="flex min-h-40 items-center justify-center overflow-hidden rounded-xl border border-line p-6 text-center"
        style={{ backgroundColor: background }}
      >
        <p className="break-words font-display font-semibold" style={preview}>
          {text || "Type something"}
        </p>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Text">
          <input className="field" value={text} onChange={(event) => setText(event.target.value)} />
        </Field>
        <Field label="Background">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={background}
              onChange={(event) => setBackground(event.target.value)}
              aria-label="Background colour"
              className="h-10 w-12 cursor-pointer rounded-lg border border-line bg-bg p-1"
            />
            <span className="font-mono text-xs text-muted">{background}</span>
          </div>
        </Field>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Slider label="Size" value={size} min={12} max={120} onChange={setSize} display={`${size}px`} />
        <Slider
          label="Letter spacing"
          value={spacing}
          min={-4}
          max={24}
          step={0.5}
          onChange={setSpacing}
          display={`${spacing}px`}
        />
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between">
            <Check
              label="Shadow"
              checked={first.enabled}
              onChange={(enabled) => setFirst({ ...first, enabled })}
            />
            <input
              type="color"
              value={first.color}
              onChange={(event) => setFirst({ ...first, color: event.target.value })}
              aria-label="Shadow colour"
              className="h-8 w-10 cursor-pointer rounded-lg border border-line bg-bg p-1"
            />
          </div>
          <div className="mt-3 space-y-2">
            <Slider label="X" value={first.x} min={-20} max={20} onChange={(x) => setFirst({ ...first, x })} />
            <Slider label="Y" value={first.y} min={-20} max={20} onChange={(y) => setFirst({ ...first, y })} />
            <Slider
              label="Blur"
              value={first.blur}
              min={0}
              max={40}
              onChange={(blur) => setFirst({ ...first, blur })}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <Check
              label="Second shadow"
              checked={second.enabled}
              onChange={(enabled) => setSecond({ ...second, enabled })}
            />
            <input
              type="color"
              value={second.color}
              onChange={(event) => setSecond({ ...second, color: event.target.value })}
              aria-label="Second shadow colour"
              className="h-8 w-10 cursor-pointer rounded-lg border border-line bg-bg p-1"
            />
          </div>
          <div className="mt-3 space-y-2">
            <Slider label="X" value={second.x} min={-20} max={20} onChange={(x) => setSecond({ ...second, x })} />
            <Slider label="Y" value={second.y} min={-20} max={20} onChange={(y) => setSecond({ ...second, y })} />
            <Slider
              label="Blur"
              value={second.blur}
              min={0}
              max={40}
              onChange={(blur) => setSecond({ ...second, blur })}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between">
            <Check
              label="Outline"
              checked={outline.enabled}
              onChange={(enabled) => setOutline({ ...outline, enabled })}
            />
            <input
              type="color"
              value={outline.color}
              onChange={(event) => setOutline({ ...outline, color: event.target.value })}
              aria-label="Outline colour"
              className="h-8 w-10 cursor-pointer rounded-lg border border-line bg-bg p-1"
            />
          </div>
          <div className="mt-3">
            <Slider
              label="Outline width"
              value={outline.width}
              min={0.5}
              max={6}
              step={0.5}
              onChange={(width) => setOutline({ ...outline, width })}
              display={`${outline.width}px`}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <Check
              label="Gradient fill"
              checked={gradient.enabled}
              onChange={(enabled) => setGradient({ ...gradient, enabled })}
            />
            <div className="flex gap-1.5">
              <input
                type="color"
                value={gradient.from}
                onChange={(event) => setGradient({ ...gradient, from: event.target.value })}
                aria-label="Gradient start colour"
                className="h-8 w-10 cursor-pointer rounded-lg border border-line bg-bg p-1"
              />
              <input
                type="color"
                value={gradient.to}
                onChange={(event) => setGradient({ ...gradient, to: event.target.value })}
                aria-label="Gradient end colour"
                className="h-8 w-10 cursor-pointer rounded-lg border border-line bg-bg p-1"
              />
            </div>
          </div>
          <div className="mt-3">
            <Field label="Plain colour" hint="used without a gradient">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={color}
                  onChange={(event) => setColor(event.target.value)}
                  aria-label="Text colour"
                  className="h-9 w-10 cursor-pointer rounded-lg border border-line bg-bg p-1"
                />
                <span className="font-mono text-xs text-muted">{color}</span>
              </div>
            </Field>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-2">
          <span className="label">CSS</span>
          <CopyButton value={css} className="px-2 py-1 text-[11px]" />
        </div>
        <pre className="mt-1.5 overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-bg p-3 font-mono text-[11px] leading-relaxed text-ink/90">
          {css}
        </pre>
      </div>
    </div>
  );
}
