export type ArtworkOptions = {
  grain: number;
  grainScale: number;
  detail: number;
  smooth: number;
  intelligent: boolean;
};

type Picture = CanvasImageSource & { width: number; height: number };

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max);

function boxBlur(values: Float32Array, width: number, height: number, radius: number) {
  const pass = (
    from: Float32Array,
    count: number,
    lines: number,
    at: (line: number, index: number) => number,
  ) => {
    const to = new Float32Array(from.length);
    for (let line = 0; line < lines; line += 1) {
      for (let index = 0; index < count; index += 1) {
        let sum = 0;
        for (let offset = -radius; offset <= radius; offset += 1) {
          sum += from[at(line, clamp(index + offset, count - 1))] ?? 0;
        }
        to[at(line, index)] = sum / (radius * 2 + 1);
      }
    }
    return to;
  };
  const across = pass(values, width, height, (y, x) => y * width + x);
  return pass(across, height, width, (x, y) => y * width + x);
}

function busyness(rgba: Uint8ClampedArray, width: number, height: number) {
  const luma = new Float32Array(width * height);
  for (let index = 0; index < luma.length; index += 1) {
    luma[index] =
      0.299 * (rgba[index * 4] ?? 0) +
      0.587 * (rgba[index * 4 + 1] ?? 0) +
      0.114 * (rgba[index * 4 + 2] ?? 0);
  }
  const at = (x: number, y: number) =>
    luma[clamp(y, height - 1) * width + clamp(x, width - 1)] ?? 0;
  let edges = new Float32Array(luma.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const gx =
        at(x + 1, y - 1) +
        2 * at(x + 1, y) +
        at(x + 1, y + 1) -
        at(x - 1, y - 1) -
        2 * at(x - 1, y) -
        at(x - 1, y + 1);
      const gy =
        at(x - 1, y + 1) +
        2 * at(x, y + 1) +
        at(x + 1, y + 1) -
        at(x - 1, y - 1) -
        2 * at(x, y - 1) -
        at(x + 1, y - 1);
      edges[y * width + x] = Math.hypot(gx, gy);
    }
  }
  edges = boxBlur(boxBlur(edges, width, height, 3), width, height, 3);
  let max = 0;
  for (const value of edges) max = Math.max(max, value);
  if (max > 0) {
    for (let index = 0; index < edges.length; index += 1) {
      edges[index] = (edges[index] ?? 0) / max;
    }
  }
  return edges;
}

function busyMask(image: Picture) {
  const scale = Math.min(1, 256 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const busy = busyness(pixels.data, canvas.width, canvas.height);
  for (let index = 0; index < busy.length; index += 1) {
    pixels.data[index * 4] = 255;
    pixels.data[index * 4 + 1] = 255;
    pixels.data[index * 4 + 2] = 255;
    pixels.data[index * 4 + 3] = Math.round((busy[index] ?? 0) * 255);
  }
  context.putImageData(pixels, 0, 0);
  return canvas;
}

function noiseCanvas(width: number, height: number, scale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(width / scale));
  canvas.height = Math.max(1, Math.ceil(height / scale));
  const context = canvas.getContext("2d");
  if (!context) return null;
  const image = context.createImageData(canvas.width, canvas.height);
  for (let index = 0; index < image.data.length; index += 4) {
    image.data[index] = Math.floor(Math.random() * 256);
    image.data[index + 1] = Math.floor(Math.random() * 256);
    image.data[index + 2] = Math.floor(Math.random() * 256);
    image.data[index + 3] = 255;
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

function maskedNoise(
  noise: HTMLCanvasElement,
  mask: HTMLCanvasElement | null,
  width: number,
  height: number,
) {
  if (!mask) return noise;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.imageSmoothingEnabled = false;
  context.drawImage(noise, 0, 0, width, height);
  context.imageSmoothingEnabled = true;
  context.globalCompositeOperation = "destination-in";
  context.drawImage(mask, 0, 0, width, height);
  return canvas;
}

function sharpen(canvas: HTMLCanvasElement, strength: number) {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;
  const { width, height } = canvas;
  const image = context.getImageData(0, 0, width, height);
  const source = new Uint8ClampedArray(image.data);
  const amount = Math.min(1, Math.max(0, strength)) * 0.9;
  const centre = 1 + 4 * amount;
  const edge = -amount;
  const pixel = (x: number, y: number, channel: number) =>
    source[(clamp(y, height - 1) * width + clamp(x, width - 1)) * 4 + channel] ?? 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const at = (y * width + x) * 4;
      for (let channel = 0; channel < 3; channel += 1) {
        image.data[at + channel] =
          centre * pixel(x, y, channel) +
          edge * pixel(x - 1, y, channel) +
          edge * pixel(x + 1, y, channel) +
          edge * pixel(x, y - 1, channel) +
          edge * pixel(x, y + 1, channel);
      }
    }
  }
  context.putImageData(image, 0, 0);
}

export function enhanceArtwork(image: Picture, options: ArtworkOptions) {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;

  if (options.smooth > 0) {
    context.filter = `blur(${(options.smooth / 50).toFixed(2)}px)`;
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  context.filter = "none";

  if (options.detail > 0) sharpen(canvas, options.detail / 100);

  if (options.grain > 0) {
    const noise = noiseCanvas(canvas.width, canvas.height, options.grainScale);
    if (noise) {
      const layer = options.intelligent
        ? maskedNoise(noise, busyMask(image), canvas.width, canvas.height)
        : noise;
      if (layer) {
        context.imageSmoothingEnabled = false;
        context.globalCompositeOperation = "overlay";
        context.globalAlpha = options.grain / 100;
        context.drawImage(layer, 0, 0, canvas.width, canvas.height);
        context.globalAlpha = 1;
        context.globalCompositeOperation = "source-over";
        context.imageSmoothingEnabled = true;
      }
    }
  }

  return canvas;
}
