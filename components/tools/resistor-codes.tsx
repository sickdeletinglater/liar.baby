"use client";

import { useState } from "react";
import { Check, CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import {
  DIGIT_BANDS,
  MULTIPLIER_BANDS,
  TOLERANCE_BANDS,
  bandHex,
  bandLabels,
  decodeBands,
  encodeValue,
  formatOhms,
  type BandColour,
  type ResistorBands,
} from "@/lib/calc/resistor";

type Mode = "value" | "colours";

const MODES: { value: Mode; label: string }[] = [
  { value: "value", label: "Colours → value" },
  { value: "colours", label: "Value → colours" },
];

const TOLERANCES = [1, 2, 0.5, 0.25, 0.1, 0.05, 5, 10];

function Swatch({ colour, label }: { colour: BandColour; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-ink">
      <span
        aria-hidden
        className="inline-block h-4 w-3 rounded-[2px] border border-black/20"
        style={{ backgroundColor: bandHex(colour) }}
      />
      {label}
    </span>
  );
}

export default function ResistorCodes() {
  const [mode, setMode] = useState<Mode>("value");
  const [bandCount, setBandCount] = useState<4 | 5>(4);
  const [bands, setBands] = useState<ResistorBands>({
    d1: "yellow",
    d2: "violet",
    multiplier: "red",
    tolerance: "gold",
  });
  const [ohmsText, setOhmsText] = useState("4700");
  const [unit, setUnit] = useState<"ohm" | "kohm" | "mohm">("ohm");
  const [tolerance, setTolerance] = useState(5);

  const decoded = decodeBands({ ...bands, d3: bandCount === 5 ? bands.d3 ?? "black" : undefined });
  const factor = unit === "ohm" ? 1 : unit === "kohm" ? 1e3 : 1e6;
  const wanted = Number(ohmsText.replace(/,/g, "").trim()) * factor;
  const encoded = bandCount === 5 ? encodeValue(wanted, 5, tolerance) : encodeValue(wanted, 4, tolerance);

  const shown = mode === "value" ? decoded : encoded ? { ohms: wanted, tolerance } : null;
  const labels = mode === "value" && decoded ? bandLabels(bands) : encoded ? bandLabels(encoded) : [];
  const colourBands =
    mode === "value"
      ? ([bands.d1, bands.d2, ...(bandCount === 5 ? [bands.d3 ?? "black"] : []), bands.multiplier, bands.tolerance] as BandColour[])
      : encoded
        ? ([encoded.d1, encoded.d2, ...(encoded.d3 ? [encoded.d3] : []), encoded.multiplier, encoded.tolerance] as BandColour[])
        : [];

  const summary = shown
    ? `${formatOhms(shown.ohms)} ±${shown.tolerance}% (${shown.ohms} Ω), ${labels.join(" · ")}`
    : "";

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Direction" value={mode} onChange={setMode} options={MODES} />
        <Segmented
          label="Bands"
          value={String(bandCount)}
          onChange={(value) => setBandCount(value === "5" ? 5 : 4)}
          options={[
            { value: "4", label: "4 band" },
            { value: "5", label: "5 band" },
          ]}
        />
      </div>

      <div className="mt-5 flex justify-center">
        <div className="relative flex h-16 w-full max-w-[360px] items-center justify-center rounded-[28px] border border-line-strong bg-[#d9c7a3]">
          <div className="flex h-full w-[86%] items-center justify-between px-3">
            {colourBands.map((colour, index) => (
              <span
                key={`${colour}-${index}`}
                aria-label={colour}
                className="block h-full w-[13px] rounded-[2px] border border-black/10"
                style={{ backgroundColor: bandHex(colour) }}
              />
            ))}
          </div>
        </div>
      </div>

      {mode === "value" ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {(
            [
              { key: "d1" as const, label: "Band 1" },
              { key: "d2" as const, label: "Band 2" },
              ...(bandCount === 5 ? [{ key: "d3" as const, label: "Band 3" }] : []),
              { key: "multiplier" as const, label: "Multiplier" },
              { key: "tolerance" as const, label: "Tolerance" },
            ] as { key: keyof ResistorBands; label: string }[]
          ).map((slot) => {
            const options =
              slot.key === "tolerance"
                ? TOLERANCE_BANDS.map((band) => ({
                    value: band.colour as string,
                    label: `${band.label} · ±${band.percent}%`,
                  }))
                : slot.key === "multiplier"
                  ? MULTIPLIER_BANDS.map((band) => ({
                      value: band.colour as string,
                      label: `${band.label} · ×${band.factor >= 1 ? band.factor.toLocaleString("en-GB") : band.factor}`,
                    }))
                  : DIGIT_BANDS.map((band) => ({
                      value: band.colour as string,
                      label: `${band.label} · ${band.digit}`,
                    }));

            return (
              <Field key={slot.key} label={slot.label}>
                <select
                  className="field py-1.5 text-[13px]"
                  value={(bands[slot.key] ?? "black") as string}
                  onChange={(event) =>
                    setBands((current) => ({ ...current, [slot.key]: event.target.value } as ResistorBands))
                  }
                  aria-label={slot.label}
                >
                  {options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <Field label="Value">
            <input
              type="text"
              inputMode="decimal"
              className="field font-mono text-sm"
              value={ohmsText}
              onChange={(event) => setOhmsText(event.target.value)}
              aria-label="Resistance value"
            />
          </Field>
          <Field label="Unit">
            <select
              className="field py-1.5 text-[13px]"
              value={unit}
              onChange={(event) => setUnit(event.target.value as "ohm" | "kohm" | "mohm")}
              aria-label="Unit"
            >
              <option value="ohm">Ω</option>
              <option value="kohm">kΩ</option>
              <option value="mohm">MΩ</option>
            </select>
          </Field>
          <Field label="Tolerance">
            <select
              className="field py-1.5 text-[13px]"
              value={String(tolerance)}
              onChange={(event) => setTolerance(Number(event.target.value))}
              aria-label="Tolerance"
            >
              {TOLERANCES.map((percent) => (
                <option key={percent} value={percent}>
                  ±{percent}%
                </option>
              ))}
            </select>
          </Field>
        </div>
      )}

      <div className="mt-5 rounded-xl border border-line bg-bg p-4">
        {shown ? (
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-2xl font-semibold text-ink">{formatOhms(shown.ohms)}</p>
              <p className="mt-1 text-[12px] text-muted">
                ±{shown.tolerance}% · {formatOhms(shown.ohms * (1 - shown.tolerance / 100))} to{" "}
                {formatOhms(shown.ohms * (1 + shown.tolerance / 100))}
              </p>
            </div>
            <CopyButton value={summary} label="Copy result" />
          </div>
        ) : (
          <p className="text-[13px] text-muted">
            {mode === "value"
              ? "Pick the band colours to read the value."
              : "Type a resistance value in the range 0.01 Ω to 99 GΩ that 4 or 5 bands can show."}
          </p>
        )}
        {labels.length ? (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3">
            {colourBands.map((colour, index) => (
              <Swatch key={`${colour}-${index}`} colour={colour} label={labels[index]} />
            ))}
          </div>
        ) : null}
      </div>

      {mode === "colours" && !encoded ? (
        <div className="mt-3">
          <Note>
            {bandCount === 5
              ? "5 bands show 3 digits. A value such as 4.7 Ω needs a multiplier of 0.1."
              : "4 bands show 2 digits. Use the 5 band mode for a value with 3 digits."}
          </Note>
        </div>
      ) : null}

      <div className="mt-4">
        <Stats
          items={[
            { label: "bands", value: String(bandCount) },
            { label: "value", value: shown ? formatOhms(shown.ohms) : "—" },
            { label: "tolerance", value: shown ? `±${shown.tolerance}%` : "—" },
          ]}
        />
      </div>

      <div className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
        <div className="rounded-xl border border-line p-3">
          <p className="text-[11px] uppercase tracking-wide text-muted">Digit colours</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {DIGIT_BANDS.map((band) => (
              <Swatch key={band.colour} colour={band.colour} label={`${band.label} · ${band.digit}`} />
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-line p-3">
          <p className="text-[11px] uppercase tracking-wide text-muted">Tolerance colours</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {TOLERANCE_BANDS.map((band) => (
              <Swatch key={band.colour} colour={band.colour} label={`${band.label} · ±${band.percent}%`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
