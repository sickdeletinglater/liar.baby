import type { Cue } from "./subtitles";

const MODEL = "Xenova/whisper-base";

type Device = "webgpu" | "wasm";

interface AsrChunk {
  text: string;
  timestamp: [number | null, number | null];
}

interface AsrOutput {
  text: string;
  chunks?: AsrChunk[];
}

interface AsrPipeline {
  (
    audio: Float32Array,
    options: Record<string, unknown>,
  ): Promise<AsrOutput>;
  dispose?: () => unknown;
}

interface ProgressEvent {
  status: string;
  file?: string;
  loaded?: number;
  total?: number;
}

type ProgressCallback = (event: ProgressEvent) => void;

interface Transformers {
  pipeline: (
    task: string,
    model: string,
    options: Record<string, unknown>,
  ) => Promise<unknown>;
  env: {
    allowLocalModels: boolean;
    useBrowserCache: boolean;
  };
}

export interface TranscribeResult {
  cues: Cue[];
  duration: number;
}

export interface TranscribeOptions {
  language?: string;
  onProgress?: (percent: number) => void;
  onStage?: (stage: "model" | "audio") => void;
}

function progressAggregator(onPercent: (percent: number) => void): ProgressCallback {
  const files = new Map<string, { loaded: number; total: number }>();
  return (event) => {
    if (event.status !== "progress" || !event.file || !event.total) return;
    files.set(event.file, {
      loaded: event.loaded ?? 0,
      total: event.total,
    });
    let loaded = 0;
    let total = 0;
    for (const value of files.values()) {
      loaded += value.loaded;
      total += value.total;
    }
    onPercent(Math.round((loaded / total) * 100));
  };
}

async function webGpuAvailable(): Promise<boolean> {
  const nav = navigator as Navigator & {
    gpu?: { requestAdapter: () => Promise<unknown> };
  };
  if (!nav.gpu) return false;
  try {
    return (await nav.gpu.requestAdapter()) !== null;
  } catch {
    return false;
  }
}

async function toMono16k(file: File): Promise<{ pcm: Float32Array; duration: number }> {
  const context = new AudioContext();
  let decoded: AudioBuffer;
  try {
    decoded = await context.decodeAudioData(await file.arrayBuffer());
  } finally {
    await context.close();
  }

  const frames = Math.max(1, Math.ceil(decoded.duration * 16000));
  const offline = new OfflineAudioContext(1, frames, 16000);
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start();
  const rendered = await offline.startRendering();
  return { pcm: rendered.getChannelData(0), duration: decoded.duration };
}

let cached: { key: string; pipe: AsrPipeline } | null = null;

export async function transcribeAudio(
  file: File,
  options: TranscribeOptions = {},
): Promise<TranscribeResult> {
  const { pcm, duration } = await toMono16k(file);
  const hasWebGpu = await webGpuAvailable();
  const { pipeline, env } = (await import("@huggingface/transformers")) as unknown as Transformers;

  env.allowLocalModels = false;
  env.useBrowserCache = true;

  options.onStage?.("model");
  const progress_callback = progressAggregator((percent) => options.onProgress?.(percent));
  const build = async (device: Device) =>
    (await pipeline("automatic-speech-recognition", MODEL, {
      device,
      dtype: device === "webgpu" ? "q4" : "q8",
      progress_callback,
    })) as AsrPipeline;

  let device: Device = hasWebGpu ? "webgpu" : "wasm";
  const key = `${MODEL}:${device}`;

  let pipe: AsrPipeline;
  if (cached?.key === key) {
    pipe = cached.pipe;
  } else {
    try {
      pipe = await build(device);
    } catch (error) {
      if (device === "wasm") throw error;
      device = "wasm";
      pipe = await build("wasm");
    }
    cached = { key: `${MODEL}:${device}`, pipe };
  }

  options.onStage?.("audio");
  const output = await pipe(pcm, {
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: true,
    language: options.language || undefined,
  });

  const chunks = output.chunks ?? [];
  const cues = chunks
    .map((chunk) => {
      const start = chunk.timestamp[0] ?? 0;
      const end = chunk.timestamp[1] ?? start + 2;
      return {
        start: Math.max(0, Math.round(start * 1000)),
        end: Math.max(0, Math.round(end * 1000)),
        text: chunk.text.trim(),
      };
    })
    .filter((cue) => cue.text.length > 0 && cue.end > cue.start);

  if (!cues.length && output.text.trim()) {
    cues.push({
      start: 0,
      end: Math.max(1, Math.round(duration * 1000)),
      text: output.text.trim(),
    });
  }

  return { cues, duration };
}
