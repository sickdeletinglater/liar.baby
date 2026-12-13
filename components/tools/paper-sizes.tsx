"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Segmented, Stats } from "@/components/ui";
import { paperSizeGroups, type PaperSize } from "@/lib/print/paper";
import { cn } from "@/lib/utils";

type Unit = "mm" | "in" | "px";
type Orientation = "portrait" | "landscape";
type Paper = PaperSize & { group: string };

const PAPERS: Paper[] = paperSizeGroups
  .filter((group) => group.id !== "common")
  .flatMap((group) => group.sizes.map((size) => ({ ...size, group: group.label })));

const DEFAULT_PAPER = PAPERS.find((paper) => paper.id === "a4") ?? PAPERS[0]!;

function number(value: number, places: number): string {
  return Number(value.toFixed(places)).toString();
}

function dimensions(paper: Paper, unit: Unit, dpi: number, orientation: Orientation) {
  const portraitWidth = unit === "mm" ? paper.widthMm : unit === "in" ? paper.widthIn : (paper.widthMm / 25.4) * dpi;
  const portraitHeight = unit === "mm" ? paper.heightMm : unit === "in" ? paper.heightIn : (paper.heightMm / 25.4) * dpi;
  return orientation === "portrait"
    ? { width: portraitWidth, height: portraitHeight }
    : { width: portraitHeight, height: portraitWidth };
}

function display(value: number, unit: Unit): string {
  return `${number(value, unit === "px" ? 0 : 2)} ${unit}`;
}

export default function PaperSizes() {
  const [query, setQuery] = useState("");
  const [unit, setUnit] = useState<Unit>("mm");
  const [dpi, setDpi] = useState(300);
  const [orientation, setOrientation] = useState<Orientation>("portrait");
  const [selected, setSelected] = useState<Paper>(DEFAULT_PAPER);

  const matches = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return PAPERS;
    return PAPERS.filter((paper) =>
      `${paper.label} ${paper.series} ${paper.region} ${number(paper.widthMm, 1)} ${number(paper.heightMm, 1)}`
        .toLowerCase()
        .includes(clean),
    );
  }, [query]);

  const groups = useMemo(() => {
    const map = new Map<string, Paper[]>();
    for (const paper of matches) {
      const list = map.get(paper.series) ?? [];
      list.push(paper);
      map.set(paper.series, list);
    }
    return Array.from(map.entries());
  }, [matches]);

  const width = dimensions(selected, unit, dpi, orientation).width;
  const height = dimensions(selected, unit, dpi, orientation).height;
  const css = `@page {\n  size: ${number(selected.widthMm, 2)}mm ${number(selected.heightMm, 2)}mm;\n  margin: 0;\n}`;
  const landscapeCss = `@page {\n  size: ${number(selected.heightMm, 2)}mm ${number(selected.widthMm, 2)}mm;\n  margin: 0;\n}`;

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[1fr_250px]">
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-line bg-bg p-5">
          <div
            className="flex max-h-64 w-full max-w-56 items-center justify-center rounded-lg border border-accent/40 bg-accent/[0.08] shadow-[0_12px_40px_-24px_rgba(168,85,247,0.8)]"
            style={{ aspectRatio: `${width || 1} / ${height || 1}` }}
          >
            <div className="text-center">
              <p className="font-mono text-lg text-ink">{selected.label}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted">
                {orientation}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <span className="label">Selected size</span>
            <p className="mt-1 text-lg font-semibold text-ink">{selected.label}</p>
            <p className="mt-0.5 text-xs text-muted">
              {selected.series} · {selected.region}
            </p>
          </div>

          <Segmented
            label="Units"
            value={unit}
            onChange={setUnit}
            options={[
              { value: "mm", label: "mm" },
              { value: "in", label: "in" },
              { value: "px", label: "px" },
            ]}
          />

          <Segmented
            label="Orientation"
            value={orientation}
            onChange={setOrientation}
            options={[
              { value: "portrait", label: "Portrait" },
              { value: "landscape", label: "Landscape" },
            ]}
          />

          <Field label="Resolution" hint="px only">
            <select
              className="field"
              value={dpi}
              onChange={(event) => setDpi(Number(event.target.value))}
              aria-label="Resolution in DPI"
            >
              {[72, 96, 150, 300, 600].map((value) => (
                <option key={value} value={value}>
                  {value} DPI
                </option>
              ))}
            </select>
          </Field>

          <div className="rounded-xl border border-line bg-bg p-3">
            <p className="font-mono text-xl text-ink">
              {display(width, unit)} <span className="text-muted">×</span> {display(height, unit)}
            </p>
            <p className="mt-1 font-mono text-[10px] text-muted">
              {number(selected.widthMm, 1)} × {number(selected.heightMm, 1)} mm
            </p>
          </div>

          <CopyButton value={orientation === "portrait" ? css : landscapeCss} label="Copy CSS" className="w-full" />
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <Field label="Find a size">
          <input
            type="search"
            className="field"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="A4, Letter, 210×297, JIS…"
            aria-label="Search paper sizes"
          />
        </Field>
        <Stats
          items={[
            { label: "sizes", value: String(PAPERS.length) },
            { label: "matches", value: String(matches.length) },
          ]}
        />
      </div>

      {groups.length ? (
        <div className="mt-4 max-h-96 space-y-5 overflow-y-auto pr-1">
          {groups.map(([series, list]) => (
            <section key={series} aria-label={series}>
              <h3 className="sticky top-0 bg-card/95 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {series}
              </h3>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {list.map((paper) => {
                  const size = dimensions(paper, unit, dpi, orientation);
                  const active = paper.id === selected.id;
                  return (
                    <button
                      key={`${paper.series}-${paper.id}`}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelected(paper)}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-left transition-colors",
                        active
                          ? "border-accent/60 bg-accent/[0.12]"
                          : "border-line bg-bg hover:border-accent/40 hover:bg-accent/[0.05]",
                      )}
                    >
                      <span className="block font-mono text-xs text-ink">{paper.label}</span>
                      <span className="mt-0.5 block font-mono text-[10px] text-muted">
                        {number(size.width, unit === "px" ? 0 : 1)} × {number(size.height, unit === "px" ? 0 : 1)} {unit}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <p className="mt-5 rounded-xl border border-line bg-bg p-3 text-xs text-muted">
          No paper size matches “{query}”. Try a name, a series or a millimetre value.
        </p>
      )}

    </div>
  );
}
