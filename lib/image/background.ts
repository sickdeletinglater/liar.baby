export const MODEL_ID = "briaai/RMBG-1.4";

const DTYPE = "fp16";

export type Device = "webgpu" | "wasm";

export type LoadProgress = { percent: number };

type MaskImage = {
  width: number;
  height: number;
  data: Uint8Array | Uint8ClampedArray;
  toCanvas?: () => HTMLCanvasElement;
};

type SegmentResult = { mask?: MaskImage };

type Pipeline = ((image: string) => Promise<SegmentResult[]>) & {
  dispose?: () => void;
};

export type Remover = {
  device: Device;
  segment: (image: string) => Promise<SegmentResult[]>;
  dispose: () => void;
};

type Transformers = {
  pipeline: (
    task: string,
    model: string,
    options: Record<string, unknown>,
  ) => Promise<Pipeline>;
  env: {
    allowLocalModels: boolean;
    useBrowserCache: boolean;
  };
};

function isIosWebKit(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export async function loadRemover(
  onProgress: (progress: LoadProgress) => void,
): Promise<Remover> {
  const { pipeline, env } = (await import(
    "@huggingface/transformers"
  )) as unknown as Transformers;

  env.allowLocalModels = false;
  env.useBrowserCache = !isIosWebKit();

  const progress_callback = (event: { status: string; progress?: number }) => {
    if (event.status === "progress" && event.progress !== undefined) {
      onProgress({ percent: Math.round(event.progress) });
    }
  };

  const build = async (device: Device) =>
    pipeline("image-segmentation", MODEL_ID, {
      device,
      dtype: DTYPE,
      progress_callback,
    });

  let device: Device = "webgpu";
  let pipe: Pipeline;

  try {
    pipe = await build("webgpu");
  } catch {
    device = "wasm";
    pipe = await build("wasm");
  }

  return {
    get device() {
      return device;
    },
    segment: async (image) => {
      try {
        return await pipe(image);
      } catch (error) {
        if (device === "wasm") throw error;
        pipe.dispose?.();
        device = "wasm";
        pipe = await build("wasm");
        return pipe(image);
      }
    },
    dispose: () => pipe.dispose?.(),
  };
}

export function maskToCanvas(mask: MaskImage): HTMLCanvasElement {
  if (typeof mask.toCanvas === "function") return mask.toCanvas();

  const canvas = document.createElement("canvas");
  canvas.width = mask.width;
  canvas.height = mask.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");

  const image = context.createImageData(mask.width, mask.height);
  const pixels = mask.width * mask.height;
  const stride = Math.max(1, Math.floor(mask.data.length / pixels));

  for (let index = 0; index < pixels; index += 1) {
    const value = mask.data[index * stride] ?? 0;
    image.data[index * 4] = value;
    image.data[index * 4 + 1] = value;
    image.data[index * 4 + 2] = value;
    image.data[index * 4 + 3] = 255;
  }

  context.putImageData(image, 0, 0);
  return canvas;
}

export function alphaMask(
  mask: HTMLCanvasElement,
  width: number,
  height: number,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");
  context.drawImage(mask, 0, 0, width, height);

  const image = context.getImageData(0, 0, width, height);
  for (let index = 0; index < image.data.length; index += 4) {
    image.data[index + 3] = image.data[index];
    image.data[index] = 255;
    image.data[index + 1] = 255;
    image.data[index + 2] = 255;
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

export type Cutout = {
  canvas: HTMLCanvasElement;
  subject: number;
};

export async function cutout(
  source: HTMLCanvasElement,
  remover: Remover,
): Promise<Cutout> {
  const results = await remover.segment(source.toDataURL("image/png"));
  const mask = results[0]?.mask;
  if (!mask) throw new Error("Did not find a subject in this image.");

  const scaled = alphaMask(
    maskToCanvas(mask),
    source.width,
    source.height,
  );

  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");
  context.drawImage(source, 0, 0);
  context.globalCompositeOperation = "destination-in";
  context.drawImage(scaled, 0, 0);
  context.globalCompositeOperation = "source-over";

  const alpha = scaled
    .getContext("2d")
    ?.getImageData(0, 0, scaled.width, scaled.height).data;
  let kept = 0;
  if (alpha) {
    for (let index = 3; index < alpha.length; index += 4) {
      if (alpha[index] > 127) kept += 1;
    }
  }

  return {
    canvas,
    subject: source.width * source.height ? kept / (source.width * source.height) : 0,
  };
}
