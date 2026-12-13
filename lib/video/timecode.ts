export interface Parts {
  h: number;
  m: number;
  s: number;
  f: number;
  negative?: boolean;
}

export interface Rate {
  id: string;
  label: string;
  nominal: number;
  exact: number;
  drop: boolean;
}

export const rates: Rate[] = [
  { id: "23.976", label: "23.976", nominal: 24, exact: 24000 / 1001, drop: false },
  { id: "24", label: "24", nominal: 24, exact: 24, drop: false },
  { id: "25", label: "25", nominal: 25, exact: 25, drop: false },
  { id: "29.97ndf", label: "29.97 NDF", nominal: 30, exact: 30000 / 1001, drop: false },
  { id: "29.97df", label: "29.97 DF", nominal: 30, exact: 30000 / 1001, drop: true },
  { id: "30", label: "30", nominal: 30, exact: 30, drop: false },
  { id: "50", label: "50", nominal: 50, exact: 50, drop: false },
  { id: "59.94ndf", label: "59.94 NDF", nominal: 60, exact: 60000 / 1001, drop: false },
  { id: "59.94df", label: "59.94 DF", nominal: 60, exact: 60000 / 1001, drop: true },
  { id: "60", label: "60", nominal: 60, exact: 60, drop: false },
];

const dropPerMinute = (nominal: number) => (nominal >= 60 ? 4 : 2);
const pad = (value: number) => String(value).padStart(2, "0");

export function frames(parts: Parts, rate: Rate): number {
  const base = rate.nominal;
  const minutes = parts.h * 60 + parts.m;
  let count = (minutes * 60 + parts.s) * base + parts.f;
  if (rate.drop) count -= dropPerMinute(base) * (minutes - Math.floor(minutes / 10));
  return parts.negative ? -count : count;
}

export function parts(frameNumber: number, rate: Rate): Parts {
  let total = Math.abs(frameNumber);
  const base = rate.nominal;

  if (rate.drop) {
    const skipped = dropPerMinute(base);
    const perTenMinutes = base * 600 - skipped * 9;
    const perMinute = base * 60 - skipped;
    const tens = Math.floor(total / perTenMinutes);
    const remainder = total % perTenMinutes;
    total +=
      skipped * 9 * tens +
      (remainder >= skipped ? skipped * Math.floor((remainder - skipped) / perMinute) : 0);
  }

  return {
    h: Math.floor(total / (base * 3600)),
    m: Math.floor(total / (base * 60)) % 60,
    s: Math.floor(total / base) % 60,
    f: total % base,
    negative: frameNumber < 0,
  };
}

export const seconds = (frameNumber: number, rate: Rate) => frameNumber / rate.exact;

export function format(value: Parts, rate: Rate): string {
  return `${value.negative ? "-" : ""}${pad(value.h)}:${pad(value.m)}:${pad(value.s)}${rate.drop ? ";" : ":"}${pad(value.f)}`;
}

export function clock(value: number): string {
  if (!Number.isFinite(value) || Math.abs(value) >= 1e12) return "—";
  const total = Math.round(Math.abs(value) * 1000);
  const whole = Math.floor(total / 1000);
  const milliseconds = String(total % 1000).padStart(3, "0");
  return `${value < 0 ? "-" : ""}${pad(Math.floor(whole / 3600))}:${pad(Math.floor(whole / 60) % 60)}:${pad(whole % 60)}.${milliseconds}`;
}

export type ParseError =
  | { kind: "empty" }
  | { kind: "too-many" }
  | { kind: "not-numeric" }
  | { kind: "frame-range"; max: number }
  | { kind: "seconds-range" }
  | { kind: "minutes-range" };

export type ParseResult =
  | { ok: true; parts: Parts; frames: number; snappedFrom?: string }
  | { ok: false; error: ParseError };

export function parse(input: string, rate: Rate): ParseResult {
  const raw = input.trim();
  if (raw === "") return { ok: false, error: { kind: "empty" } };

  const negative = raw.startsWith("-");
  const tokens = (negative ? raw.slice(1) : raw)
    .split(/[:;.,]/)
    .map((token) => token.trim());
  if (tokens.length > 4) return { ok: false, error: { kind: "too-many" } };
  if (tokens.some((token) => !/^\d+$/.test(token))) {
    return { ok: false, error: { kind: "not-numeric" } };
  }

  const padded = [0, 0, 0, 0];
  tokens.forEach((token, index) => {
    padded[4 - tokens.length + index] = Number(token);
  });
  const [h, m, s, f] = padded as [number, number, number, number];

  if (f >= rate.nominal) {
    return { ok: false, error: { kind: "frame-range", max: rate.nominal - 1 } };
  }
  if (s > 59) return { ok: false, error: { kind: "seconds-range" } };
  if (m > 59) return { ok: false, error: { kind: "minutes-range" } };

  const result: Parts = { h, m, s, f, negative };
  let snappedFrom: string | undefined;
  const skipped = dropPerMinute(rate.nominal);
  if (rate.drop && m % 10 !== 0 && s === 0 && f < skipped) {
    snappedFrom = format({ h, m, s, f }, rate);
    result.f = skipped;
  }

  return { ok: true, parts: result, frames: frames(result, rate), snappedFrom };
}

export const blank = (rate: Rate) => `--:--:--${rate.drop ? ";" : ":"}--`;
