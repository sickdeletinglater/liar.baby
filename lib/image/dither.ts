const DIFFUSION: Record<string, { div: number; rows: number[][] }> = {
  "floyd-steinberg": { div: 16, rows: [[7], [3, 5, 1]] },
  atkinson: {
    div: 8,
    rows: [
      [1, 1],
      [1, 1, 1],
      [0, 1, 0],
    ],
  },
  jarvis: {
    div: 48,
    rows: [
      [7, 5],
      [3, 5, 7, 5, 3],
      [1, 3, 5, 3, 1],
    ],
  },
  stucki: {
    div: 42,
    rows: [
      [8, 4],
      [2, 4, 8, 4, 2],
      [1, 2, 4, 2, 1],
    ],
  },
  burkes: {
    div: 32,
    rows: [
      [8, 4],
      [2, 4, 8, 4, 2],
    ],
  },
  sierra: {
    div: 32,
    rows: [
      [5, 3],
      [2, 4, 5, 4, 2],
      [0, 2, 3, 2, 0],
    ],
  },
  "sierra-lite": { div: 4, rows: [[2], [1, 1, 0]] },
};

const BAYER: Record<string, number> = {
  "bayer-2": 2,
  "bayer-4": 4,
  "bayer-8": 8,
};

export const DITHER_ALGORITHMS = [
  { id: "floyd-steinberg", label: "Floyd–Steinberg" },
  { id: "atkinson", label: "Atkinson" },
  { id: "jarvis", label: "Jarvis–Judice–Ninke" },
  { id: "stucki", label: "Stucki" },
  { id: "burkes", label: "Burkes" },
  { id: "sierra", label: "Sierra" },
  { id: "sierra-lite", label: "Sierra Lite" },
  { id: "bayer-2", label: "Bayer 2 × 2" },
  { id: "bayer-4", label: "Bayer 4 × 4" },
  { id: "bayer-8", label: "Bayer 8 × 8" },
] as const;

export type DitherAlgorithm = (typeof DITHER_ALGORITHMS)[number]["id"];

export type DitherOptions = {
  algorithm: DitherAlgorithm;
  colour: boolean;
  levels: number;
  scale: number;
};

export function bayerMatrix(size: number): number[][] {
  let matrix = [[0]];
  while (matrix.length < size) {
    const n = matrix.length;
    const next = Array.from({ length: n * 2 }, () =>
      new Array<number>(n * 2).fill(0),
    );
    for (let y = 0; y < n; y += 1) {
      for (let x = 0; x < n; x += 1) {
        const value = matrix[y]![x]! * 4;
        next[y]![x] = value;
        next[y]![x + n] = value + 2;
        next[y + n]![x] = value + 3;
        next[y + n]![x + n] = value + 1;
      }
    }
    matrix = next;
  }
  return matrix;
}

export function ditherPlane(
  plane: Float32Array,
  width: number,
  height: number,
  algorithm: string,
  levels: number,
): void {
  const step = 255 / (levels - 1);
  const quantise = (value: number) =>
    Math.min(255, Math.max(0, Math.round(value / step) * step));
  const size = BAYER[algorithm];

  if (size) {
    const matrix = bayerMatrix(size);
    for (let y = 0, index = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1, index += 1) {
        plane[index] = quantise(
          plane[index]! +
            ((matrix[y % size]![x % size]! + 0.5) / (size * size) - 0.5) *
              step,
        );
      }
    }
    return;
  }

  const { div, rows } =
    DIFFUSION[algorithm] ?? DIFFUSION["floyd-steinberg"]!;
  for (let y = 0, index = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1, index += 1) {
      const old = plane[index]!;
      const next = quantise(old);
      plane[index] = next;
      const error = (old - next) / div;
      if (!error) continue;
      for (let rowIndex = 0; rowIndex < rows.length && y + rowIndex < height; rowIndex += 1) {
        const row = rows[rowIndex]!;
        const first = rowIndex ? -((row.length - 1) >> 1) : 1;
        for (let cell = 0; cell < row.length; cell += 1) {
          const nx = x + first + cell;
          if (nx >= 0 && nx < width) {
            plane[index + rowIndex * width + first + cell]! +=
              error * row[cell]!;
          }
        }
      }
    }
  }
}

export function dither(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  options: DitherOptions,
): void {
  const scale = Math.max(1, Math.round(options.scale));
  const levels = Math.max(2, Math.round(options.levels));
  const w = Math.ceil(width / scale);
  const h = Math.ceil(height / scale);
  const channels = options.colour ? 3 : 1;
  const planes = Array.from(
    { length: channels },
    () => new Float32Array(w * h),
  );

  for (let cy = 0; cy < h; cy += 1) {
    for (let cx = 0; cx < w; cx += 1) {
      let red = 0;
      let green = 0;
      let blue = 0;
      let count = 0;
      const yEnd = Math.min(height, (cy + 1) * scale);
      const xEnd = Math.min(width, (cx + 1) * scale);
      for (let y = cy * scale; y < yEnd; y += 1) {
        for (let x = cx * scale; x < xEnd; x += 1) {
          const index = (y * width + x) * 4;
          red += data[index]!;
          green += data[index + 1]!;
          blue += data[index + 2]!;
          count += 1;
        }
      }
      const at = cy * w + cx;
      if (options.colour) {
        planes[0]![at] = red / count;
        planes[1]![at] = green / count;
        planes[2]![at] = blue / count;
      } else {
        planes[0]![at] =
          (0.2126 * red + 0.7152 * green + 0.0722 * blue) / count;
      }
    }
  }

  for (const plane of planes) {
    ditherPlane(plane, w, h, options.algorithm, levels);
  }

  const [red, green = red, blue = red] = planes as [
    Float32Array,
    Float32Array?,
    Float32Array?,
  ];

  for (let y = 0; y < height; y += 1) {
    const row = Math.floor(y / scale) * w;
    for (let x = 0; x < width; x += 1) {
      const at = row + Math.floor(x / scale);
      const index = (y * width + x) * 4;
      data[index] = red[at]!;
      data[index + 1] = green[at]!;
      data[index + 2] = blue[at]!;
    }
  }
}
