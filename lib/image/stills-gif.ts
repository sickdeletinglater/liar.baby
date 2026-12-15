type GifEncoder = {
  writeFrame: (
    index: Uint8Array,
    width: number,
    height: number,
    options: { palette: number[][]; delay: number; repeat?: number },
  ) => void;
  finish: () => void;
  bytes: () => Uint8Array;
};

type GifModule = {
  GIFEncoder: () => GifEncoder;
  quantize: (data: Uint8Array | Uint8ClampedArray, colors: number) => number[][];
  applyPalette: (data: Uint8Array | Uint8ClampedArray, palette: number[][]) => Uint8Array;
};

export type Fit = "cover" | "contain";

export type StillsGifOptions = {
  /** Width of the output in pixels. The height follows the frame ratio. */
  width: number;
  /** Delay between frames in milliseconds. */
  delay: number;
  /** true loops for ever, false plays the frames once. */
  loop: boolean;
  fit: Fit;
  background: string;
};

export type StillsGifResult = {
  blob: Blob;
  width: number;
  height: number;
  frames: number;
};

export function frameHeight(width: number, frameWidth: number, frameHeightPx: number): number {
  if (!frameWidth || !frameHeightPx) return Math.max(1, Math.round(width));
  return Math.max(1, Math.round((width * frameHeightPx) / frameWidth));
}

/** Pack still frames into an animated GIF, all in the browser. */
export async function createStillsGif(
  frames: ImageBitmap[],
  options: StillsGifOptions,
  onProgress?: (progress: number) => void,
): Promise<StillsGifResult> {
  if (!frames.length) throw new Error("Add at least one image.");
  const first = frames[0];
  const width = Math.max(1, Math.round(options.width));
  const height = frameHeight(width, first.width, first.height);
  const module = (await import("gifenc")) as unknown as GifModule;
  const gif = module.GIFEncoder();
  const delay = Math.max(20, Math.round(options.delay));

  for (let index = 0; index < frames.length; index += 1) {
    const bitmap = frames[index];
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Canvas is not available in this browser.");

    context.fillStyle = options.background;
    context.fillRect(0, 0, width, height);

    const scale =
      options.fit === "cover"
        ? Math.max(width / bitmap.width, height / bitmap.height)
        : Math.min(width / bitmap.width, height / bitmap.height);
    const drawWidth = Math.max(1, Math.round(bitmap.width * scale));
    const drawHeight = Math.max(1, Math.round(bitmap.height * scale));
    context.imageSmoothingQuality = "high";
    context.drawImage(
      bitmap,
      Math.round((width - drawWidth) / 2),
      Math.round((height - drawHeight) / 2),
      drawWidth,
      drawHeight,
    );

    const data = context.getImageData(0, 0, width, height).data;
    const palette = module.quantize(data, 256);
    const indexed = module.applyPalette(data, palette);
    gif.writeFrame(indexed, width, height, {
      palette,
      delay,
      repeat: index === 0 ? (options.loop ? 0 : -1) : undefined,
    });
    onProgress?.((index + 1) / frames.length);
  }

  gif.finish();
  const bytes = gif.bytes();
  return {
    blob: new Blob([new Uint8Array(bytes)], { type: "image/gif" }),
    width,
    height,
    frames: frames.length,
  };
}
