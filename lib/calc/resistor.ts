export type BandColour =
  | "black"
  | "brown"
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "blue"
  | "violet"
  | "grey"
  | "white"
  | "gold"
  | "silver";

export type DigitBand = { colour: BandColour; digit: number; hex: string; label: string };
export type MultiplierBand = { colour: BandColour; factor: number; hex: string; label: string };
export type ToleranceBand = { colour: BandColour; percent: number; hex: string; label: string };

export const DIGIT_BANDS: DigitBand[] = [
  { colour: "black", digit: 0, hex: "#111111", label: "Black" },
  { colour: "brown", digit: 1, hex: "#7b4a1e", label: "Brown" },
  { colour: "red", digit: 2, hex: "#d0342c", label: "Red" },
  { colour: "orange", digit: 3, hex: "#f08a24", label: "Orange" },
  { colour: "yellow", digit: 4, hex: "#f4d03f", label: "Yellow" },
  { colour: "green", digit: 5, hex: "#2f9e44", label: "Green" },
  { colour: "blue", digit: 6, hex: "#2b6cb0", label: "Blue" },
  { colour: "violet", digit: 7, hex: "#8e44ad", label: "Violet" },
  { colour: "grey", digit: 8, hex: "#8d9497", label: "Grey" },
  { colour: "white", digit: 9, hex: "#f7f7f5", label: "White" },
];

export const MULTIPLIER_BANDS: MultiplierBand[] = [
  { colour: "silver", factor: 0.01, hex: "#c9cdd2", label: "Silver" },
  { colour: "gold", factor: 0.1, hex: "#d6ad4c", label: "Gold" },
  { colour: "black", factor: 1, hex: "#111111", label: "Black" },
  { colour: "brown", factor: 10, hex: "#7b4a1e", label: "Brown" },
  { colour: "red", factor: 100, hex: "#d0342c", label: "Red" },
  { colour: "orange", factor: 1000, hex: "#f08a24", label: "Orange" },
  { colour: "yellow", factor: 10000, hex: "#f4d03f", label: "Yellow" },
  { colour: "green", factor: 100000, hex: "#2f9e44", label: "Green" },
  { colour: "blue", factor: 1000000, hex: "#2b6cb0", label: "Blue" },
  { colour: "violet", factor: 10000000, hex: "#8e44ad", label: "Violet" },
  { colour: "grey", factor: 100000000, hex: "#8d9497", label: "Grey" },
  { colour: "white", factor: 1000000000, hex: "#f7f7f5", label: "White" },
];

export const TOLERANCE_BANDS: ToleranceBand[] = [
  { colour: "brown", percent: 1, hex: "#7b4a1e", label: "Brown" },
  { colour: "red", percent: 2, hex: "#d0342c", label: "Red" },
  { colour: "green", percent: 0.5, hex: "#2f9e44", label: "Green" },
  { colour: "blue", percent: 0.25, hex: "#2b6cb0", label: "Blue" },
  { colour: "violet", percent: 0.1, hex: "#8e44ad", label: "Violet" },
  { colour: "grey", percent: 0.05, hex: "#8d9497", label: "Grey" },
  { colour: "gold", percent: 5, hex: "#d6ad4c", label: "Gold" },
  { colour: "silver", percent: 10, hex: "#c9cdd2", label: "Silver" },
];

export type ResistorBands = {
  d1: BandColour;
  d2: BandColour;
  d3?: BandColour;
  multiplier: BandColour;
  tolerance: BandColour;
};

function digitOf(colour: BandColour): number | null {
  return DIGIT_BANDS.find((band) => band.colour === colour)?.digit ?? null;
}

function factorOf(colour: BandColour): number | null {
  return MULTIPLIER_BANDS.find((band) => band.colour === colour)?.factor ?? null;
}

function toleranceOf(colour: BandColour): number | null {
  return TOLERANCE_BANDS.find((band) => band.colour === colour)?.percent ?? null;
}

export function bandHex(colour: BandColour): string {
  return (
    DIGIT_BANDS.find((band) => band.colour === colour)?.hex ??
    MULTIPLIER_BANDS.find((band) => band.colour === colour)?.hex ??
    "#111111"
  );
}

export type Decoded = { ohms: number; tolerance: number };

export function decodeBands(bands: ResistorBands): Decoded | null {
  const first = digitOf(bands.d1);
  const second = digitOf(bands.d2);
  const third = bands.d3 ? digitOf(bands.d3) : null;
  const factor = factorOf(bands.multiplier);
  const tolerance = toleranceOf(bands.tolerance);
  if (first === null || second === null || factor === null || tolerance === null) return null;
  if (bands.d3 && third === null) return null;

  const digits = bands.d3 ? first * 100 + second * 10 + (third as number) : first * 10 + second;
  return { ohms: digits * factor, tolerance };
}

export function encodeValue(
  ohms: number,
  bandCount: 4 | 5,
  tolerance: number,
): ResistorBands | null {
  if (!Number.isFinite(ohms) || ohms <= 0) return null;
  const toleranceBand = TOLERANCE_BANDS.find((band) => band.percent === tolerance);
  if (!toleranceBand) return null;

  const low = bandCount === 4 ? 10 : 100;
  const high = bandCount === 4 ? 99 : 999;

  for (const band of MULTIPLIER_BANDS) {
    if (band.factor < 0.01) continue;
    const digits = ohms / band.factor;
    const rounded = Math.round(digits);
    if (rounded < low || rounded > high) continue;
    if (Math.abs(digits - rounded) > 0.02 * rounded) continue;

    const text = String(rounded);
    const d1 = DIGIT_BANDS.find((item) => item.digit === Number(text[0]))?.colour;
    const d2 = DIGIT_BANDS.find((item) => item.digit === Number(text[1]))?.colour;
    const d3 = text.length === 3 ? DIGIT_BANDS.find((item) => item.digit === Number(text[2]))?.colour : undefined;
    if (!d1 || !d2 || (bandCount === 5 && !d3)) continue;

    return { d1, d2, d3, multiplier: band.colour, tolerance: toleranceBand.colour };
  }

  return null;
}

export function formatOhms(ohms: number): string {
  if (!Number.isFinite(ohms)) return "—";
  const trim = (value: number) =>
    value
      .toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2)
      .replace(/\.?0+$/, "");
  if (ohms >= 1e9) return `${trim(ohms / 1e9)} GΩ`;
  if (ohms >= 1e6) return `${trim(ohms / 1e6)} MΩ`;
  if (ohms >= 1e3) return `${trim(ohms / 1e3)} kΩ`;
  return `${trim(ohms)} Ω`;
}

export function bandLabels(bands: ResistorBands): string[] {
  const labels = [bands.d1, bands.d2];
  if (bands.d3) labels.push(bands.d3);
  labels.push(bands.multiplier, bands.tolerance);
  return labels.map((colour) => colour.charAt(0).toUpperCase() + colour.slice(1));
}
