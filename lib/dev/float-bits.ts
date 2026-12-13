export type FloatView = {
  width: 32 | 64;
  hex: string;
  bits: string;
  sign: string;
  exponent: string;
  mantissa: string;
  value: string;
  bias: number;
};

function view(value: number, width: 32 | 64): FloatView {
  const buffer = new ArrayBuffer(width / 8);
  const data = new DataView(buffer);
  if (width === 32) data.setFloat32(0, value);
  else data.setFloat64(0, value);

  const bits = Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(2).padStart(8, "0"))
    .join("");

  const exponentLength = width === 32 ? 8 : 11;
  const exponent = bits.slice(1, 1 + exponentLength);
  const mantissa = bits.slice(1 + exponentLength);
  const decoded = width === 32 ? data.getFloat32(0) : data.getFloat64(0);

  return {
    width,
    hex: `0x${Array.from(new Uint8Array(buffer))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("")}`,
    bits,
    sign: bits.slice(0, 1),
    exponent,
    mantissa,
    value: String(decoded),
    bias: width === 32 ? 127 : 1023,
  };
}

export function inspectFloat(value: number): FloatView[] {
  return [view(value, 32), view(value, 64)];
}
