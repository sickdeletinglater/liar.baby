export type RisoInk = { name: string; hex: string };

export const RISO_INKS: RisoInk[] = [
  { name: "Black", hex: "#111111" },
  { name: "Riso Red", hex: "#ff4c65" },
  { name: "Bright Red", hex: "#f15060" },
  { name: "Orange", hex: "#ff6c2f" },
  { name: "Sunflower", hex: "#ffb511" },
  { name: "Yellow", hex: "#ffe800" },
  { name: "Green", hex: "#00a95c" },
  { name: "Teal", hex: "#00838a" },
  { name: "Blue", hex: "#0078bf" },
  { name: "Federal Blue", hex: "#3d5588" },
  { name: "Purple", hex: "#765ba7" },
  { name: "Orchid", hex: "#aa60bf" },
  { name: "Fluorescent Pink", hex: "#ff48b0" },
  { name: "Aqua", hex: "#5ec8e5" },
  { name: "Burgundy", hex: "#914e72" },
  { name: "Coral", hex: "#ff8e91" },
];

export type RisoSettings = {
  inkA: string;
  inkB: string;
  black: boolean;
  halftone: number;
  contrast: number;
};

export type RisoLayer = {
  name: string;
  color: string;
  canvas: HTMLCanvasElement;
  url: string;
  coverage: number;
};

export type RisoResult = {
  layers: RisoLayer[];
  composite: HTMLCanvasElement;
  compositeUrl: string;
  width: number;
  height: number;
};

const BAYER = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

const clamp = (value: number) => Math.max(0, Math.min(1, value));

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((part) => part + part).join("") : value;
  const number = Number.parseInt(full, 16);
  return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
}

export function inkName(hex: string): string {
  return RISO_INKS.find((ink) => ink.hex.toLowerCase() === hex.toLowerCase())?.name ?? "Custom ink";
}

function makeLayer(
  name: string,
  hex: string,
  width: number,
  height: number,
  coverage: Float32Array,
  composite: Uint8ClampedArray,
): RisoLayer {
  const [red, green, blue] = hexToRgb(hex);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");
  const image = context.createImageData(width, height);
  let total = 0;

  for (let index = 0; index < coverage.length; index += 1) {
    const alpha = clamp(coverage[index]);
    total += alpha;
    const at = index * 4;
    image.data[at] = red;
    image.data[at + 1] = green;
    image.data[at + 2] = blue;
    image.data[at + 3] = Math.round(alpha * 255);
    const mix = (red / 255) * alpha + (1 - alpha);
    composite[at] = Math.round(composite[at] * mix);
    composite[at + 1] = Math.round(composite[at + 1] * ((green / 255) * alpha + (1 - alpha)));
    composite[at + 2] = Math.round(composite[at + 2] * ((blue / 255) * alpha + (1 - alpha)));
    composite[at + 3] = 255;
  }
  context.putImageData(image, 0, 0);
  return {
    name,
    color: hex,
    canvas,
    url: canvas.toDataURL("image/png"),
    coverage: coverage.length ? total / coverage.length : 0,
  };
}

export function separateRiso(
  source: HTMLCanvasElement,
  settings: RisoSettings,
): RisoResult {
  const width = source.width;
  const height = source.height;
  const context = source.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Canvas is not available in this browser.");
  const image = context.getImageData(0, 0, width, height);
  const pixelCount = width * height;
  const black = new Float32Array(pixelCount);
  const spotA = new Float32Array(pixelCount);
  const spotB = new Float32Array(pixelCount);
  const [aR, aG, aB] = hexToRgb(settings.inkA);
  const [bR, bG, bB] = hexToRgb(settings.inkB);
  const aDenom = Math.max(1, aR * aR + aG * aG + aB * aB);
  const bDenom = Math.max(1, bR * bR + bG * bG + bB * bB);

  for (let index = 0; index < pixelCount; index += 1) {
    const at = index * 4;
    const alpha = image.data[at + 3] / 255;
    const red = image.data[at] * alpha + 255 * (1 - alpha);
    const green = image.data[at + 1] * alpha + 255 * (1 - alpha);
    const blue = image.data[at + 2] * alpha + 255 * (1 - alpha);
    const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
    const blackCoverage = clamp(1 - luminance);
    const aCoverage = clamp(1 - (red * aR + green * aG + blue * aB) / aDenom - blackCoverage * 0.25);
    const bCoverage = clamp(1 - (red * bR + green * bG + blue * bB) / bDenom - blackCoverage * 0.25);
    black[index] = blackCoverage;
    spotA[index] = aCoverage;
    spotB[index] = bCoverage;
  }

  const contrast = Math.max(0.3, settings.contrast);
  const halftone = clamp(settings.halftone);
  const shape = (value: number, x: number, y: number) => {
    const adjusted = Math.pow(clamp(value), 1 / contrast);
    const threshold = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
    return adjusted * (1 - halftone) + (adjusted > threshold ? 1 : 0) * halftone;
  };

  const blackPlate = new Float32Array(pixelCount);
  const plateA = new Float32Array(pixelCount);
  const plateB = new Float32Array(pixelCount);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      blackPlate[index] = shape(black[index], x, y);
      plateA[index] = shape(spotA[index], x, y);
      plateB[index] = shape(spotB[index], x, y);
    }
  }

  const composite = new Uint8ClampedArray(width * height * 4);
  for (let index = 0; index < pixelCount; index += 1) {
    composite[index * 4] = 255;
    composite[index * 4 + 1] = 255;
    composite[index * 4 + 2] = 255;
    composite[index * 4 + 3] = 255;
  }

  const layers: RisoLayer[] = [];
  if (settings.black) {
    layers.push(makeLayer("Black", "#111111", width, height, blackPlate, composite));
  }
  layers.push(makeLayer(inkName(settings.inkA), settings.inkA, width, height, plateA, composite));
  layers.push(makeLayer(inkName(settings.inkB), settings.inkB, width, height, plateB, composite));

  const compositeCanvas = document.createElement("canvas");
  compositeCanvas.width = width;
  compositeCanvas.height = height;
  const compositeContext = compositeCanvas.getContext("2d");
  if (!compositeContext) throw new Error("Canvas is not available in this browser.");
  const compositeImage = compositeContext.createImageData(width, height);
  compositeImage.data.set(composite);
  compositeContext.putImageData(compositeImage, 0, 0);

  return {
    layers,
    composite: compositeCanvas,
    compositeUrl: compositeCanvas.toDataURL("image/png"),
    width,
    height,
  };
}
