export type IbanReport = {
  input: string;
  iban: string;
  print: string;
  country: string;
  countryName: string;
  known: boolean;
  sepa: boolean;
  length: number;
  expectedLength?: number;
  check: string;
  expectedCheck?: string;
  valid: boolean;
  errors: string[];
};

export type BicReport = {
  bic: string;
  country: string;
  countryName: string;
  location: string;
  branch: string;
  valid: boolean;
  errors: string[];
};

const LENGTHS: Record<string, number> = {
  AL: 28,
  AD: 24,
  AT: 20,
  AZ: 28,
  BH: 22,
  BY: 28,
  BE: 16,
  BA: 20,
  BR: 29,
  BG: 22,
  CR: 22,
  HR: 21,
  CY: 28,
  CZ: 24,
  DK: 18,
  DO: 28,
  TL: 23,
  EE: 20,
  EG: 29,
  SV: 28,
  FO: 18,
  FI: 18,
  FR: 27,
  GE: 22,
  DE: 22,
  GI: 23,
  GR: 27,
  GL: 18,
  GT: 28,
  HU: 28,
  IS: 26,
  IQ: 23,
  IE: 22,
  IL: 23,
  IT: 27,
  JO: 30,
  KZ: 20,
  XK: 20,
  KW: 30,
  LV: 21,
  LB: 28,
  LY: 25,
  LI: 21,
  LT: 20,
  LU: 20,
  MK: 19,
  MT: 31,
  MR: 27,
  MU: 30,
  MD: 24,
  MC: 27,
  MN: 20,
  ME: 22,
  NL: 18,
  NO: 15,
  PK: 24,
  PS: 29,
  PL: 28,
  PT: 25,
  QA: 29,
  RO: 24,
  LC: 32,
  SM: 27,
  ST: 25,
  SA: 24,
  RS: 22,
  SC: 31,
  SK: 24,
  SI: 19,
  ES: 24,
  SD: 18,
  SE: 24,
  CH: 21,
  TN: 24,
  TR: 26,
  UA: 29,
  AE: 23,
  GB: 22,
  VA: 22,
  VG: 24,
};

const SEPA = new Set([
  "AD",
  "AT",
  "BE",
  "BG",
  "CH",
  "CY",
  "CZ",
  "DE",
  "DK",
  "EE",
  "ES",
  "FI",
  "FO",
  "FR",
  "GB",
  "GI",
  "GL",
  "GR",
  "HR",
  "HU",
  "IE",
  "IS",
  "IT",
  "LI",
  "LT",
  "LU",
  "LV",
  "MC",
  "MT",
  "NL",
  "NO",
  "PL",
  "PT",
  "RO",
  "SE",
  "SI",
  "SK",
  "SM",
  "VA",
]);

let regions: Intl.DisplayNames | null = null;

export function countryName(code: string): string {
  try {
    regions ??= new Intl.DisplayNames(["en-GB"], { type: "region" });
    return regions.of(code) ?? code;
  } catch {
    return code;
  }
}

export function normalize(value: string): string {
  return value.toUpperCase().replace(/[\s.-]/g, "");
}

export function formatIban(value: string): string {
  return normalize(value).replace(/(.{4})/g, "$1 ").trim();
}

export function mod97(value: string): number {
  const moved = value.slice(4) + value.slice(0, 4);
  let rest = 0;
  for (const character of moved) {
    const parsed = Number.parseInt(character, 36);
    if (Number.isNaN(parsed)) return Number.NaN;
    rest = (rest * (parsed > 9 ? 100 : 10) + parsed) % 97;
  }
  return rest;
}

export function expectedCheck(value: string): string | undefined {
  if (value.length < 5) return undefined;
  const rest = mod97(`${value.slice(0, 2)}00${value.slice(4)}`);
  return Number.isNaN(rest) ? undefined : String(98 - rest).padStart(2, "0");
}

export function ibanReport(value: string): IbanReport | null {
  const input = value.trim();
  if (!input) return null;
  const iban = normalize(input);
  const country = iban.slice(0, 2);
  const length = LENGTHS[country];
  const check = iban.slice(2, 4);
  const expected = expectedCheck(iban);
  const errors: string[] = [];

  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]+$/.test(iban)) {
    errors.push("Use a country code, two check digits and the account code.");
  }
  if (!length) errors.push("This country is not in the IBAN list.");
  else if (iban.length !== length) {
    errors.push(`${country} IBANs have ${length} characters. This one has ${iban.length}.`);
  }
  if (!/^\d{2}$/.test(check)) errors.push("The check digits must be two numbers.");
  else if (expected && check !== expected) {
    errors.push(`The check digits should be ${expected}.`);
  }
  if (!errors.length && mod97(iban) !== 1) errors.push("The IBAN checksum is not valid.");

  return {
    input,
    iban,
    print: formatIban(iban),
    country,
    countryName: countryName(country),
    known: Boolean(length),
    sepa: SEPA.has(country),
    length: iban.length,
    expectedLength: length,
    check,
    expectedCheck: expected,
    valid: errors.length === 0,
    errors,
  };
}

export function bicReport(value: string): BicReport | null {
  const input = value.trim();
  if (!input) return null;
  const bic = normalize(input);
  const country = bic.slice(4, 6);
  const errors: string[] = [];
  if (!/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(bic)) {
    errors.push("A BIC is 8 or 11 letters and numbers.");
  }
  if (!/^[A-Z]{2}$/.test(country)) errors.push("The BIC country is not valid.");
  return {
    bic,
    country,
    countryName: countryName(country),
    location: bic.slice(6, 8),
    branch: bic.slice(8, 11) || "XXX",
    valid: errors.length === 0,
    errors,
  };
}
