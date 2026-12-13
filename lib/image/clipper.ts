export type Rect = { x: number; y: number; width: number; height: number };
export type Size = { width: number; height: number };
export type Margins = {
  top: number;
  right: number;
  bottom: number;
  left: number;
  savedPercent: number;
};

export function keptRect(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): Rect | null {
  let top = height;
  let bottom = -1;
  let left = width;
  let right = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] === 0) continue;
      if (y < top) top = y;
      bottom = y;
      if (x < left) left = x;
      if (x > right) right = x;
    }
  }

  if (bottom < 0) return null;
  return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

export function margins(kept: Rect, size: Size): Margins {
  const area = size.width * size.height;
  return {
    top: kept.y,
    left: kept.x,
    bottom: size.height - kept.y - kept.height,
    right: size.width - kept.x - kept.width,
    savedPercent:
      area > 0
        ? Math.round((1 - (kept.width * kept.height) / area) * 100)
        : 0,
  };
}
