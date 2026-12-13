import { drawVideoFrame, seekVideo } from "./media";

type GifEncoder = {
  writeFrame: (
    index: Uint8Array,
    width: number,
    height: number,
    options: {
      palette: number[][];
      delay: number;
      repeat?: number;
    },
  ) => void;
  finish: () => void;
  bytes: () => Uint8Array;
};

type GifModule = {
  GIFEncoder: () => GifEncoder;
  quantize: (data: Uint8Array | Uint8ClampedArray, colors: number) => number[][];
  applyPalette: (
    data: Uint8Array | Uint8ClampedArray,
    palette: number[][],
  ) => Uint8Array;
};

export type GifResult = {
  blob: Blob;
  width: number;
  height: number;
  frames: number;
};

export async function createGif(
  video: HTMLVideoElement,
  start: number,
  end: number,
  fps: number,
  requestedWidth: number,
  onProgress?: (progress: number) => void,
): Promise<GifResult> {
  const duration = Math.max(0.1, end - start);
  const frames = Math.max(1, Math.min(120, Math.round(duration * fps)));
  const sourceWidth = Math.max(1, video.videoWidth);
  const sourceHeight = Math.max(1, video.videoHeight);
  const width = Math.max(1, Math.min(requestedWidth, sourceWidth));
  const height = Math.max(1, Math.round((width * sourceHeight) / sourceWidth));
  const module = (await import("gifenc")) as unknown as GifModule;
  const gif = module.GIFEncoder();
  const delay = Math.max(2, Math.round(1000 / fps));

  video.pause();

  for (let index = 0; index < frames; index += 1) {
    const time = Math.min(
      Math.max(start, end - 0.001),
      start + (duration * index) / frames,
    );
    await seekVideo(video, time);
    const canvas = drawVideoFrame(video, width);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Canvas is not available in this browser.");
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const palette = module.quantize(data, 256);
    const indexed = module.applyPalette(data, palette);
    gif.writeFrame(indexed, canvas.width, canvas.height, {
      palette,
      delay,
      repeat: index === 0 ? 0 : undefined,
    });
    onProgress?.((index + 1) / frames);
  }

  gif.finish();
  const bytes = gif.bytes();
  return {
    blob: new Blob([new Uint8Array(bytes)], { type: "image/gif" }),
    width,
    height,
    frames,
  };
}
