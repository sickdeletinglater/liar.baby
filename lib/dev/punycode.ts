const BASE = 36;
const T_MIN = 1;
const T_MAX = 26;
const SKEW = 38;
const DAMP = 700;
const INITIAL_BIAS = 72;
const INITIAL_N = 128;
const DELIMITER = "-";

function adapt(delta: number, points: number, first: boolean): number {
  let value = first ? Math.floor(delta / DAMP) : delta >> 1;
  value += Math.floor(value / points);
  let k = 0;
  while (value > ((BASE - T_MIN) * T_MAX) >> 1) {
    value = Math.floor(value / (BASE - T_MIN));
    k += BASE;
  }
  return k + Math.floor(((BASE - T_MIN + 1) * value) / (value + SKEW));
}

function digitToBasic(digit: number): string {
  return String.fromCharCode(digit + 22 + 75 * (digit < 26 ? 1 : 0));
}

function basicToDigit(code: number): number {
  if (code - 48 < 10) return code - 22;
  if (code - 65 < 26) return code - 65;
  if (code - 97 < 26) return code - 97;
  return BASE;
}

function encodeLabel(input: string): string {
  const points: number[] = Array.from(input, (char) => char.codePointAt(0) ?? 0);
  const out: string[] = [];
  const basic = points.filter((point) => point < 0x80);
  for (const point of basic) out.push(String.fromCharCode(point));
  let handled = basic.length;
  const basicCount = handled;
  if (basicCount > 0) out.push(DELIMITER);

  let n = INITIAL_N;
  let delta = 0;
  let bias = INITIAL_BIAS;

  while (handled < points.length) {
    let next = Number.POSITIVE_INFINITY;
    for (const point of points) if (point >= n && point < next) next = point;
    delta += (next - n) * (handled + 1);
    n = next;

    for (const point of points) {
      if (point < n) delta += 1;
      if (point !== n) continue;

      let q = delta;
      for (let k = BASE; ; k += BASE) {
        const t = k <= bias ? T_MIN : k >= bias + T_MAX ? T_MAX : k - bias;
        if (q < t) break;
        const rest = q - t;
        const span = BASE - t;
        out.push(digitToBasic(t + (rest % span)));
        q = Math.floor(rest / span);
      }
      out.push(digitToBasic(q));
      bias = adapt(delta, handled + 1, handled === basicCount);
      delta = 0;
      handled += 1;
    }

    delta += 1;
    n += 1;
  }

  return out.join("");
}

function decodeLabel(input: string): string {
  const out: number[] = [];
  const split = input.lastIndexOf(DELIMITER);

  let index = 0;
  if (split > -1) {
    for (let cursor = 0; cursor < split; cursor += 1) {
      const code = input.charCodeAt(cursor);
      if (code >= 0x80) throw new Error("A basic code point must be ASCII.");
      out.push(code);
    }
    index = split + 1;
  }

  let n = INITIAL_N;
  let i = 0;
  let bias = INITIAL_BIAS;

  while (index < input.length) {
    const start = i;
    let weight = 1;

    for (let k = BASE; ; k += BASE) {
      if (index >= input.length) throw new Error("This label is cut short.");
      const digit = basicToDigit(input.charCodeAt(index));
      index += 1;
      if (digit >= BASE) throw new Error("This label holds a character that is not allowed.");
      i += digit * weight;
      const t = k <= bias ? T_MIN : k >= bias + T_MAX ? T_MAX : k - bias;
      if (digit < t) break;
      weight *= BASE - t;
      if (!Number.isSafeInteger(weight)) throw new Error("This label is too large.");
    }

    const points = out.length + 1;
    bias = adapt(i - start, points, start === 0);
    n += Math.floor(i / points);
    i %= points;
    if (n > 0x10ffff) throw new Error("This label holds an invalid code point.");
    out.splice(i, 0, n);
    i += 1;
  }

  return String.fromCodePoint(...out);
}

export function toAscii(domain: string): string {
  return domain
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/[/?#].*$/, "")
    .split(".")
    .map((label) => {
      if (!label) return label;
      if (/^[\x00-\x7f]+$/.test(label)) return label.toLowerCase();
      return `xn--${encodeLabel(label)}`;
    })
    .filter((label) => label !== "")
    .join(".");
}

export function toUnicode(domain: string): string {
  return domain
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/[/?#].*$/, "")
    .split(".")
    .map((label) => {
      const lower = label.toLowerCase();
      if (!lower.startsWith("xn--")) return lower;
      const decoded = decodeLabel(lower.slice(4));
      if (encodeLabel(decoded) !== lower.slice(4)) throw new Error("This label does not decode cleanly.");
      return decoded;
    })
    .filter((label) => label !== "")
    .join(".");
}

export function convertDomain(input: string): {
  ascii: string;
  unicode: string;
  url: string;
  error: string;
} {
  const trimmed = input.trim();
  if (!trimmed) return { ascii: "", unicode: "", url: "", error: "" };
  if (!/[.]/.test(trimmed) && !/^xn--/i.test(trimmed)) {
    return { ascii: "", unicode: "", url: "", error: "Add a domain with a dot, such as bücher.example." };
  }

  try {
    const ascii = toAscii(trimmed);
    const unicode = toUnicode(ascii);
    const url = new URL(`https://${ascii}`).href;
    return { ascii, unicode, url, error: "" };
  } catch (cause) {
    return {
      ascii: "",
      unicode: "",
      url: "",
      error: cause instanceof Error ? cause.message : "This domain could not be converted.",
    };
  }
}
