"use client";

import { useEffect, useRef, useState } from "react";
import { Field, Note, Stats } from "@/components/ui";

const PRESETS = ["Inter", "Roboto", "Lora", "Space Grotesk", "IBM Plex Mono", "Playfair Display"];
const SIZES = [12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72];
const WEIGHTS = [
  { value: 300, label: "300" },
  { value: 400, label: "400" },
  { value: 700, label: "700" },
];

export default function FontWaterfall() {
  const [family, setFamily] = useState("");
  const [loadedName, setLoadedName] = useState("");
  const [sample, setSample] = useState("The quick brown fox jumps over the lazy dog");
  const [googleName, setGoogleName] = useState("Inter");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const face = useRef<FontFace | null>(null);
  const links = useRef<string[]>([]);

  useEffect(
    () => () => {
      if (face.current) document.fonts.delete(face.current);
      for (const id of links.current) document.getElementById(id)?.remove();
    },
    [],
  );

  async function loadLocal(file: File) {
    setError("");
    try {
      const data = await file.arrayBuffer();
      const next = new FontFace("Waterfall Local", data);
      await next.load();
      if (face.current) document.fonts.delete(face.current);
      document.fonts.add(next);
      face.current = next;
      setFamily("Waterfall Local");
      setLoadedName(file.name);
    } catch {
      setError("This font file could not be read. Use TTF, OTF, WOFF or WOFF2.");
    }
  }

  async function loadGoogle(name: string) {
    const clean = name.trim().replace(/["']/g, "");
    if (!clean) return;

    setError("");
    setLoading(true);
    const id = `google-font-${clean.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(clean).replace(/%20/g, "+")}:wght@300;400;700&display=swap`;
      document.head.appendChild(link);
      links.current.push(id);
    }

    try {
      await Promise.race([
        document.fonts.load(`16px "${clean}"`),
        new Promise((_, reject) => window.setTimeout(() => reject(new Error("timeout")), 8000)),
      ]);
      if (!document.fonts.check(`16px "${clean}"`)) throw new Error("missing");
      setFamily(clean);
      setLoadedName(clean);
    } catch {
      setError(`"${clean}" did not load. Check the family name and your connection.`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Google Fonts family">
          <div className="flex gap-2">
            <input
              className="field"
              value={googleName}
              onChange={(event) => setGoogleName(event.target.value)}
              placeholder="Inter"
              aria-label="Google Fonts family name"
            />
            <button
              type="button"
              className="btn shrink-0 px-3 text-xs"
              onClick={() => loadGoogle(googleName)}
              disabled={loading}
            >
              {loading ? "Loading" : "Load"}
            </button>
          </div>
        </Field>

        <Field label="Or open a font file">
          <input
            type="file"
            accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
            className="field cursor-pointer text-xs file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-panel file:px-2 file:py-1 file:text-[11px] file:text-ink"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void loadLocal(file);
              event.target.value = "";
            }}
            aria-label="Font file"
          />
        </Field>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            className="rounded-full border border-line bg-[var(--color-panel)] px-2.5 py-1 text-[11.5px] text-muted transition-colors hover:text-ink"
            onClick={() => {
              setGoogleName(preset);
              void loadGoogle(preset);
            }}
          >
            {preset}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <Field label="Sample text">
          <input className="field" value={sample} onChange={(event) => setSample(event.target.value)} />
        </Field>
      </div>

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      <div className="mt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="label">Waterfall</span>
          <span className="text-[11.5px] text-muted">
            {family ? loadedName : "load a font to start"}
          </span>
        </div>

        {family ? (
          <div className="mt-3 space-y-5">
            {WEIGHTS.map((weight) => (
              <div key={weight.value}>
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  weight {weight.label}
                </p>
                <div className="mt-1 divide-y divide-line border-y border-line">
                  {SIZES.map((size) => (
                    <div key={size} className="flex items-baseline gap-3 py-1">
                      <span className="w-8 shrink-0 text-right font-mono text-[10px] tabular-nums text-muted">
                        {size}
                      </span>
                      <p
                        className="min-w-0 flex-1 truncate text-ink"
                        style={{ fontFamily: family, fontSize: `${size}px`, fontWeight: weight.value, lineHeight: 1.35 }}
                      >
                        {sample}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-[13px] leading-relaxed text-muted">
            Load a Google Font or open a font file. The sample then shows at {SIZES.length} sizes and three
            weights.
          </p>
        )}
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "sizes", value: String(SIZES.length) },
            { label: "weights", value: String(WEIGHTS.length) },
            { label: "font", value: family ? loadedName || family : "none" },
          ]}
        />
      </div>
    </div>
  );
}
