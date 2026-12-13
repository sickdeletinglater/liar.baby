export type FileMode = {
  bits: boolean[];
  digits: number[];
  octal: string;
  symbolic: string;
};

export const PERMISSION_LABELS = ["Read", "Write", "Execute"];

export function modeFromBits(bits: boolean[]): FileMode {
  const digits = [0, 1, 2].map((group) => {
    const read = bits[group * 3] ? 4 : 0;
    const write = bits[group * 3 + 1] ? 2 : 0;
    const execute = bits[group * 3 + 2] ? 1 : 0;
    return read + write + execute;
  });
  const symbolic = digits
    .map((digit) => `${digit & 4 ? "r" : "-"}${digit & 2 ? "w" : "-"}${digit & 1 ? "x" : "-"}`)
    .join("");
  return { bits, digits, octal: digits.join(""), symbolic };
}

export function parseMode(input: string): FileMode | null {
  const value = input.trim();
  if (/^0?[0-7]{3}$/.test(value)) {
    const digits = value.slice(-3).split("").map(Number);
    const bits: boolean[] = [];
    for (const digit of digits) {
      bits.push((digit & 4) !== 0, (digit & 2) !== 0, (digit & 1) !== 0);
    }
    return modeFromBits(bits);
  }
  if (/^[rwx-]{9}$/.test(value)) {
    return modeFromBits(value.split("").map((character) => character !== "-"));
  }
  return null;
}
