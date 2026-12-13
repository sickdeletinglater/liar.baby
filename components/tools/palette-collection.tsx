"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/ui";
import { curatedPalettes } from "@/lib/colour/data";
import { copyText } from "@/lib/utils";

export default function PaletteCollection() {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");

  const palettes = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return curatedPalettes;
    return curatedPalettes.filter(
      (palette) =>
        palette.name.toLowerCase().includes(term) ||
        palette.colors.some((color) => color.toLowerCase().includes(term)),
    );
  }, [query]);

  async function copyColor(color: string) {
    if (await copyText(color)) setCopied(color);
  }

  return (
    <div className="card p-5 sm:p-6">
      <label htmlFor="palette-search" className="label">
        Search palettes
      </label>
      <input
        id="palette-search"
        type="search"
        className="field mt-1.5"
        placeholder="Name or hex"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label="Search palettes"
      />

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {palettes.map((palette) => (
          <div key={palette.name} className="rounded-2xl border border-line bg-bg/40 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-ink">{palette.name}</p>
              <CopyButton value={palette.colors.join(", ")} label="Copy" />
            </div>
            <div className="mt-3 flex overflow-hidden rounded-lg border border-line">
              {palette.colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  className="h-16 flex-1 transition-transform hover:scale-y-105"
                  style={{ backgroundColor: color }}
                  onClick={() => void copyColor(color)}
                  aria-label={`Copy ${color}`}
                  title={color}
                />
              ))}
            </div>
            <p className="mt-2 font-mono text-[10px] text-muted">
              {copied && palette.colors.some((color) => color === copied)
                ? `Copied ${copied}`
                : palette.colors.join("  ")}
            </p>
          </div>
        ))}
      </div>

      {!palettes.length ? (
        <p className="mt-5 text-sm text-muted">No palette matches that search.</p>
      ) : null}
    </div>
  );
}
