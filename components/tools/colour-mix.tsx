"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Segmented, Slider, Stats } from "@/components/ui";
import { ColourInput } from "@/components/ui/colour-input";
import { hexToRgb, mix, formatHsl, formatRgb, rgbToHex } from "@/lib/colour/core";
import { labToRgb, rgbToLab } from "@/lib/colour/lab";

type Mode = "rgb" | "lab";

export default function ColourMix() {
  const [one, setOne] = useState("#ff6a4d");
  const [two, setTwo] = useState("#2e1065");
  const [mode, setMode] = useState<Mode>("rgb");
  const [amount, setAmount] = useState(50);

  const blend = useMemo(() => {
    const t = amount / 100;
    if (mode === "rgb") {
      const [a, b] = [one, two];
      return mix(a, b, t);
    }
    const first = hexToRgb(one) ?? [0, 0, 0];
    const second = hexToRgb(two) ?? [0, 0, 0];
    const from = rgbToLab(...first);
    const to = rgbToLab(...second);
    const rgb = labToRgb(
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t,
      from[2] + (to[2] - from[2]) * t,
    );
    return rgbToHex(...rgb);
  }, [one, two, mode, amount]);

  const ramp = Array.from({ length: 9 }, (_, index) => {
    const t = index / 8;
    if (mode === "rgb") return mix(one, two, t);
    const first = hexToRgb(one) ?? [0, 0, 0];
    const second = hexToRgb(two) ?? [0, 0, 0];
    const from = rgbToLab(...first);
    const to = rgbToLab(...second);
    return rgbToHex(
      ...labToRgb(
        from[0] + (to[0] - from[0]) * t,
        from[1] + (to[1] - from[1]) * t,
        from[2] + (to[2] - from[2]) * t,
      ),
    );
  });

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Colour A">
              <ColourInput label="Colour A" value={one} onChange={setOne} />
            </Field>
            <Field label="Colour B">
              <ColourInput label="Colour B" value={two} onChange={setTwo} />
            </Field>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Segmented
              label="Blend space"
              value={mode}
              onChange={setMode}
              options={[
                { value: "rgb", label: "RGB" },
                { value: "lab", label: "Lab" },
              ]}
            />
            <div className="min-w-48 flex-1">
              <Slider
                label="Mix"
                value={amount}
                min={0}
                max={100}
                onChange={setAmount}
                display={`${amount}% B`}
              />
            </div>
          </div>

          <div>
            <div
              className="h-36 rounded-xl border border-line"
              style={{ backgroundColor: blend }}
              aria-label="Mixed colour"
            />
            <div className="mt-2 flex h-8 overflow-hidden rounded-lg border border-line">
              {ramp.map((colour) => (
                <span key={colour} className="flex-1" style={{ backgroundColor: colour }} />
              ))}
            </div>
          </div>

          <div className="divide-y divide-line border-y border-line">
            {[
              { label: "HEX", value: blend },
              { label: "RGB", value: formatRgb(blend) },
              { label: "HSL", value: formatHsl(blend) },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-4 py-3">
                <span className="w-10 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  {item.label}
                </span>
                <code className="min-w-0 flex-1 truncate font-mono text-sm text-ink/90">
                  {item.value}
                </code>
                <CopyButton value={item.value} className="px-2 py-1 text-[11px]" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="checker overflow-hidden rounded-lg border border-line">
            <div className="flex h-32 items-center justify-center" style={{ backgroundColor: blend }}>
              <span className="font-mono text-xs text-black/70">{blend.toUpperCase()}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="h-12 flex-1 rounded-md border border-line" style={{ backgroundColor: one }} />
            <span className="h-12 flex-1 rounded-md border border-line" style={{ backgroundColor: blend }} />
            <span className="h-12 flex-1 rounded-md border border-line" style={{ backgroundColor: two }} />
          </div>
          <Stats
            items={[
              { label: "A", value: one },
              { label: "B", value: two },
              { label: "mix", value: `${amount}%` },
            ]}
          />
          <p className="text-[12px] leading-relaxed text-muted">
            Lab blending keeps the midpoints bright. RGB blending drifts darker, the way paint does
            not.
          </p>
        </div>
      </div>
    </div>
  );
}
