export type DiffBox = { x: number; y: number; width: number; height: number };

export type DiffStats = {
  changed: number;
  total: number;
  max: number;
  box: DiffBox | null;
};

export function diffPixels(
  a: Uint8ClampedArray,
  b: Uint8ClampedArray,
  width: number,
  threshold: number,
  out?: Uint8ClampedArray,
): DiffStats {
  const total = a.length / 4;
  let changed = 0;
  let max = 0;
  let left = width;
  let top = Infinity;
  let right = -1;
  let bottom = -1;

  for (let pixel = 0, index = 0; pixel < total; pixel += 1, index += 4) {
    const delta = Math.max(
      Math.abs(a[index]! - b[index]!),
      Math.abs(a[index + 1]! - b[index + 1]!),
      Math.abs(a[index + 2]! - b[index + 2]!),
      Math.abs(a[index + 3]! - b[index + 3]!),
    );
    if (delta > max) max = delta;

    if (delta > threshold) {
      changed += 1;
      const x = pixel % width;
      const y = (pixel - x) / width;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      bottom = y;
      if (out) {
        out[index] = 255;
        out[index + 1] = 220 - Math.round((delta * 220) / 255);
        out[index + 2] = 0;
        out[index + 3] = 255;
      }
    } else if (out) {
      const grey = Math.round(
        0.299 * a[index]! + 0.587 * a[index + 1]! + 0.114 * a[index + 2]!,
      );
      out[index] = grey;
      out[index + 1] = grey;
      out[index + 2] = grey;
      out[index + 3] = Math.round(a[index + 3]! / 3);
    }
  }

  return {
    changed,
    total,
    max,
    box: changed
      ? { x: left, y: top, width: right - left + 1, height: bottom - top + 1 }
      : null,
  };
}
