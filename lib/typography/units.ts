export type Unit = "px" | "pt" | "pc" | "ag" | "cc" | "in" | "mm" | "cm" | "em" | "rem";

export type UnitInfo = {
  name: string;
  description: string;
  toPx: (value: number, basePx: number, ppi: number) => number;
  fromPx: (px: number, basePx: number, ppi: number) => number;
};

export const CSS_PPI = 96;
const PT_PER_INCH = 72;
const PT_PER_PICA = 12;
const AGATES_PER_INCH = 14;
const MM_PER_INCH = 25.4;
const MM_PER_CICERO = 4.512;

export const UNITS: Record<Unit, UnitInfo> = {
  px: {
    name: "Pixels",
    description: "Screen pixels",
    toPx: (value) => value,
    fromPx: (px) => px,
  },
  pt: {
    name: "Points",
    description: "72 points per inch",
    toPx: (value, _base, ppi) => value * (ppi / PT_PER_INCH),
    fromPx: (px, _base, ppi) => px * (PT_PER_INCH / ppi),
  },
  pc: {
    name: "Picas",
    description: "12 points per pica",
    toPx: (value, _base, ppi) => value * PT_PER_PICA * (ppi / PT_PER_INCH),
    fromPx: (px, _base, ppi) => (px / PT_PER_PICA) * (PT_PER_INCH / ppi),
  },
  ag: {
    name: "Agates",
    description: "14 agates per inch",
    toPx: (value, _base, ppi) => value * (ppi / AGATES_PER_INCH),
    fromPx: (px, _base, ppi) => px * (AGATES_PER_INCH / ppi),
  },
  cc: {
    name: "Ciceros",
    description: "12 Didot points",
    toPx: (value, _base, ppi) => value * MM_PER_CICERO * (ppi / MM_PER_INCH),
    fromPx: (px, _base, ppi) => px / (MM_PER_CICERO * (ppi / MM_PER_INCH)),
  },
  in: {
    name: "Inches",
    description: "Imperial inch",
    toPx: (value, _base, ppi) => value * ppi,
    fromPx: (px, _base, ppi) => px / ppi,
  },
  mm: {
    name: "Millimetres",
    description: "Metric millimetre",
    toPx: (value, _base, ppi) => value * (ppi / MM_PER_INCH),
    fromPx: (px, _base, ppi) => px * (MM_PER_INCH / ppi),
  },
  cm: {
    name: "Centimetres",
    description: "Metric centimetre",
    toPx: (value, _base, ppi) => value * (ppi / (MM_PER_INCH / 10)),
    fromPx: (px, _base, ppi) => px * (MM_PER_INCH / 10 / ppi),
  },
  em: {
    name: "Em",
    description: "Relative to the parent size",
    toPx: (value, basePx) => value * basePx,
    fromPx: (px, basePx) => px / basePx,
  },
  rem: {
    name: "Rem",
    description: "Relative to the root size",
    toPx: (value, basePx) => value * basePx,
    fromPx: (px, basePx) => px / basePx,
  },
};

export const UNIT_ORDER = Object.keys(UNITS) as Unit[];

export function parseNumber(text: string): number | undefined {
  const clean = text.trim().replace(",", ".");
  if (!clean) return undefined;
  const value = Number(clean);
  return Number.isFinite(value) && value >= 0 ? value : undefined;
}

export function formatValue(value: number): string {
  const magnitude = Math.abs(value);
  if (!Number.isFinite(value)) return "—";
  if (magnitude < 0.001) return "0";
  const places =
    magnitude >= 1000 ? 2 : magnitude >= 100 ? 3 : magnitude >= 10 ? 4 : magnitude >= 1 ? 5 : 6;
  return Number(value.toFixed(places)).toString();
}

export function unitLabel(unit: Unit): string {
  return UNITS[unit].name;
}
