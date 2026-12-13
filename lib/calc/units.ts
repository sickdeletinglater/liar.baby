import { formatNumber } from "./core";

export type Unit = {
  symbol: string;
  label: string;
  factor: number;
  offset?: number;
};

export type UnitCategory = { name: string; units: Unit[] };

const unit = (symbol: string, label: string, factor: number, offset = 0): Unit => ({
  symbol,
  label,
  factor,
  offset,
});

const kib = 1024;

export const unitCategories: UnitCategory[] = [
  {
    name: "Length",
    units: [
      unit("m", "Metres", 1),
      unit("km", "Kilometres", 1000),
      unit("cm", "Centimetres", 0.01),
      unit("mm", "Millimetres", 0.001),
      unit("mi", "Miles", 1609.344),
      unit("yd", "Yards", 0.9144),
      unit("ft", "Feet", 0.3048),
      unit("in", "Inches", 0.0254),
      unit("nmi", "Nautical miles", 1852),
    ],
  },
  {
    name: "Weight",
    units: [
      unit("kg", "Kilograms", 1),
      unit("g", "Grams", 0.001),
      unit("mg", "Milligrams", 1e-6),
      unit("lb", "Pounds", 0.45359237),
      unit("oz", "Ounces", 0.028349523125),
      unit("st", "Stones", 6.35029318),
      unit("t", "Tonnes", 1000),
    ],
  },
  {
    name: "Temperature",
    units: [
      unit("°C", "Celsius", 1, 273.15),
      unit("°F", "Fahrenheit", 5 / 9, 273.15 - (32 * 5) / 9),
      unit("K", "Kelvin", 1),
    ],
  },
  {
    name: "Data",
    units: [
      unit("B", "Bytes", 1),
      unit("KB", "Kilobytes", kib),
      unit("MB", "Megabytes", kib ** 2),
      unit("GB", "Gigabytes", kib ** 3),
      unit("TB", "Terabytes", kib ** 4),
      unit("PB", "Petabytes", kib ** 5),
      unit("b", "Bits", 1 / 8),
      unit("Kb", "Kilobits", kib / 8),
      unit("Mb", "Megabits", (kib ** 2) / 8),
      unit("Gb", "Gigabits", (kib ** 3) / 8),
    ],
  },
  {
    name: "Speed",
    units: [
      unit("m/s", "Metres per second", 1),
      unit("km/h", "Kilometres per hour", 1 / 3.6),
      unit("mph", "Miles per hour", 0.44704),
      unit("kn", "Knots", 1852 / 3600),
      unit("ft/s", "Feet per second", 0.3048),
    ],
  },
  {
    name: "Volume",
    units: [
      unit("L", "Litres", 1),
      unit("mL", "Millilitres", 0.001),
      unit("m³", "Cubic metres", 1000),
      unit("gal", "Gallons (US)", 3.785411784),
      unit("gal UK", "Gallons (UK)", 4.54609),
      unit("qt", "Quarts (US)", 0.946352946),
      unit("pt", "Pints (US)", 0.473176473),
      unit("cup", "Cups (US)", 0.2365882365),
      unit("fl oz", "Fluid ounces (US)", 0.0295735295625),
      unit("tbsp", "Tablespoons", 0.01478676478125),
      unit("tsp", "Teaspoons", 0.00492892159375),
    ],
  },
  {
    name: "Area",
    units: [
      unit("m²", "Square metres", 1),
      unit("km²", "Square kilometres", 1e6),
      unit("ft²", "Square feet", 0.09290304),
      unit("yd²", "Square yards", 0.83612736),
      unit("mi²", "Square miles", 2589988.110336),
      unit("ha", "Hectares", 1e4),
      unit("ac", "Acres", 4046.8564224),
    ],
  },
  {
    name: "Time",
    units: [
      unit("s", "Seconds", 1),
      unit("ms", "Milliseconds", 0.001),
      unit("µs", "Microseconds", 1e-6),
      unit("ns", "Nanoseconds", 1e-9),
      unit("min", "Minutes", 60),
      unit("hr", "Hours", 3600),
      unit("d", "Days", 86_400),
      unit("wk", "Weeks", 604_800),
      unit("ftn", "Fortnights", 1_209_600),
      unit("mo", "Months", 2_629_746),
      unit("yr", "Years", 31_556_952),
    ],
  },
  {
    name: "Pressure",
    units: [
      unit("Pa", "Pascals", 1),
      unit("hPa", "Hectopascals", 100),
      unit("bar", "Bars", 1e5),
      unit("mbar", "Millibars", 100),
      unit("psi", "PSI", 6894.757293168),
      unit("inHg", "Inches of mercury", 3386.389),
      unit("mmHg", "Millimetres of mercury", 133.322387415),
    ],
  },
];

export const openingPairs: Record<string, [string, string]> = {
  Length: ["km", "mi"],
  Weight: ["kg", "lb"],
  Temperature: ["°C", "°F"],
  Data: ["GB", "MB"],
  Speed: ["km/h", "mph"],
  Volume: ["L", "gal"],
  Area: ["m²", "ft²"],
  Time: ["hr", "min"],
  Pressure: ["bar", "psi"],
};

export function toBase(unitValue: Unit, value: number): number {
  return value * unitValue.factor + (unitValue.offset ?? 0);
}

export function fromBase(unitValue: Unit, value: number): number {
  return (value - (unitValue.offset ?? 0)) / unitValue.factor;
}

export function convertUnit(value: number, from: Unit, to: Unit): number {
  return fromBase(to, toBase(from, value));
}

export function formatUnitValue(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const magnitude = Math.abs(value);
  if (magnitude !== 0 && (magnitude >= 1e9 || magnitude < 1e-4)) {
    return formatNumber(value, 6);
  }
  return formatNumber(value, 8);
}
