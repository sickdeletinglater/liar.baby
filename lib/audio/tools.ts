import { encodeWav } from "@/lib/audio/wav";

export const AUDIO_ACCEPT =
  "audio/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.opus,.flac,.aiff,.caf";

export type WaveformPeaks = {
  min: Float32Array;
  max: Float32Array;
};

let sharedContext: AudioContext | null = null;

export function audioContext(): AudioContext {
  sharedContext ??= new AudioContext();
  return sharedContext;
}

export function channelsOf(buffer: AudioBuffer): Float32Array[] {
  return Array.from({ length: buffer.numberOfChannels }, (_, index) =>
    buffer.getChannelData(index),
  );
}

export async function decodeAudioFile(file: File): Promise<AudioBuffer> {
  return audioContext().decodeAudioData(await file.arrayBuffer());
}

export function wavBlob(buffer: AudioBuffer): Blob {
  return encodeWav(buffer);
}

export function peakDb(channels: Float32Array[]): number {
  let peak = 0;
  for (const channel of channels) {
    for (const value of channel) {
      const level = Math.abs(value);
      if (level > peak) peak = level;
    }
  }
  return peak === 0 ? -Infinity : 20 * Math.log10(peak);
}

export function rmsDb(channels: Float32Array[]): number {
  let sum = 0;
  let count = 0;
  for (const channel of channels) {
    for (const value of channel) {
      sum += value * value;
      count += 1;
    }
  }
  return count === 0 ? -Infinity : 10 * Math.log10(sum / count);
}

export function extractPeaks(
  channels: Float32Array[],
  buckets: number,
  from = 0,
  to = 1,
): WaveformPeaks {
  const length = channels[0]?.length ?? 0;
  const min = new Float32Array(buckets);
  const max = new Float32Array(buckets);
  if (!length || buckets < 1) return { min, max };

  const start = Math.max(0, Math.floor(length * from));
  const end = Math.min(length, Math.ceil(length * to));

  for (let bucket = 0; bucket < buckets; bucket += 1) {
    const begin = start + Math.floor(((end - start) * bucket) / buckets);
    const stop = Math.max(
      begin + 1,
      start + Math.floor(((end - start) * (bucket + 1)) / buckets),
    );
    let low = Infinity;
    let high = -Infinity;
    for (const channel of channels) {
      for (let index = begin; index < Math.min(stop, channel.length); index += 1) {
        const value = channel[index];
        if (value < low) low = value;
        if (value > high) high = value;
      }
    }
    min[bucket] = Number.isFinite(low) ? low : 0;
    max[bucket] = Number.isFinite(high) ? high : 0;
  }

  return { min, max };
}

export function drawWaveform(
  canvas: HTMLCanvasElement,
  peaks: WaveformPeaks,
  options: {
    width: number;
    height: number;
    color: string;
    background?: string;
    line?: boolean;
  },
): void {
  const { width, height, color, background, line } = options;
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d");
  if (!context) return;

  if (background && background !== "transparent") {
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    context.clearRect(0, 0, canvas.width, canvas.height);
  }

  const columns = peaks.min.length;
  const middle = canvas.height / 2;
  context.fillStyle = color;
  context.strokeStyle = color;
  context.lineWidth = Math.max(1, canvas.height / 100);

  if (line) {
    context.beginPath();
    for (let column = 0; column < columns; column += 1) {
      const x = (column / Math.max(1, columns - 1)) * canvas.width;
      const value = (peaks.max[column] + peaks.min[column]) / 2;
      const y = middle - value * middle;
      if (column === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
    return;
  }

  for (let column = 0; column < columns; column += 1) {
    const x = (column * canvas.width) / columns;
    const barWidth = Math.max(1, canvas.width / columns);
    const top = middle - peaks.max[column] * middle;
    const bottom = middle - peaks.min[column] * middle;
    context.fillRect(x, top, barWidth, Math.max(1, bottom - top));
  }
}

function kWeighting(sampleRate: number): [number[], number[]] {
  let f0 = 1681.974450955533;
  let q = 0.7071752369554196;
  const gainDb = 3.999843853973347;
  let k = Math.tan((Math.PI * f0) / sampleRate);
  const vh = Math.pow(10, gainDb / 20);
  const vb = Math.pow(vh, 0.4996667741545416);
  let a0 = 1 + k / q + k * k;
  const shelf = [
    (vh + (vb * k) / q + k * k) / a0,
    (2 * (k * k - vh)) / a0,
    (vh - (vb * k) / q + k * k) / a0,
    (2 * (k * k - 1)) / a0,
    (1 - k / q + k * k) / a0,
  ];

  f0 = 38.13547087602444;
  q = 0.5003270373238773;
  k = Math.tan((Math.PI * f0) / sampleRate);
  a0 = 1 + k / q + k * k;
  const highpass = [
    1,
    -2,
    1,
    (2 * (k * k - 1)) / a0,
    (1 - k / q + k * k) / a0,
  ];

  return [shelf, highpass];
}

function filtered(samples: Float32Array, coefficients: [number[], number[]]): Float32Array {
  let current = samples;
  for (const [b0, b1, b2, a1, a2] of coefficients) {
    const next = new Float32Array(current.length);
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    for (let index = 0; index < current.length; index += 1) {
      const x = current[index];
      const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      next[index] = y;
    }
    current = next;
  }
  return current;
}

export function integratedLufs(
  channels: Float32Array[],
  sampleRate: number,
): number {
  const frames = channels[0]?.length ?? 0;
  const blockFrames = Math.round(0.4 * sampleRate);
  const hopFrames = Math.round(0.1 * sampleRate);
  if (!frames || frames < blockFrames) return NaN;

  const coefficients = kWeighting(sampleRate);
  const weighted = channels.map((channel) => filtered(channel, coefficients));
  const energies: number[] = [];

  for (let start = 0; start + blockFrames <= frames; start += hopFrames) {
    let sum = 0;
    for (const channel of weighted) {
      for (let index = start; index < start + blockFrames; index += 1) {
        sum += channel[index] * channel[index];
      }
    }
    energies.push(sum / blockFrames);
  }

  const loudness = (energy: number) => -0.691 + 10 * Math.log10(energy);
  const mean = (values: number[]) =>
    values.reduce((total, value) => total + value, 0) / values.length;
  const aboveAbsolute = energies.filter((energy) => loudness(energy) > -70);
  if (!aboveAbsolute.length) return NaN;
  const relativeGate = loudness(mean(aboveAbsolute)) - 10;
  const gated = energies.filter((energy) => loudness(energy) > relativeGate);
  if (!gated.length) return NaN;
  return loudness(mean(gated));
}

export type GainPlan = {
  gainDb: number;
  limited: boolean;
  outPeakDb: number;
};

export function planGain(
  lufs: number,
  peak: number,
  targetLufs: number,
  ceilingDb = -1,
): GainPlan {
  if (!Number.isFinite(lufs) || !Number.isFinite(peak)) {
    return { gainDb: 0, limited: false, outPeakDb: peak };
  }
  const wanted = targetLufs - lufs;
  const headroom = ceilingDb - peak;
  const limited = wanted > headroom;
  const gainDb = limited ? headroom : wanted;
  return { gainDb, limited, outPeakDb: peak + gainDb };
}

export function dbToGain(db: number): number {
  return 10 ** (db / 20);
}

export async function renderAudio(
  buffer: AudioBuffer,
  options: {
    start?: number;
    end?: number;
    gain?: number;
    fadeIn?: number;
    fadeOut?: number;
  } = {},
): Promise<AudioBuffer> {
  const start = Math.max(0, Math.min(buffer.duration, options.start ?? 0));
  const end = Math.max(
    start + 0.001,
    Math.min(buffer.duration, options.end ?? buffer.duration),
  );
  const gain = options.gain ?? 1;
  const fadeIn = Math.max(0, options.fadeIn ?? 0);
  const fadeOut = Math.max(0, options.fadeOut ?? 0);
  const channels = Math.min(2, Math.max(1, buffer.numberOfChannels));
  const frames = Math.max(1, Math.ceil((end - start) * buffer.sampleRate));
  const offline = new OfflineAudioContext(channels, frames, buffer.sampleRate);
  const source = offline.createBufferSource();
  source.buffer = buffer;
  const gainNode = offline.createGain();
  const duration = end - start;
  const inTime = Math.min(fadeIn, duration / 2);
  const outTime = Math.min(fadeOut, duration / 2);

  gainNode.gain.setValueAtTime(inTime > 0 ? 0 : gain, 0);
  if (inTime > 0) gainNode.gain.linearRampToValueAtTime(gain, inTime);
  gainNode.gain.setValueAtTime(gain, Math.max(inTime, duration - outTime));
  if (outTime > 0) gainNode.gain.linearRampToValueAtTime(0, duration);

  source.connect(gainNode).connect(offline.destination);
  source.start(0, start, duration);
  return offline.startRendering();
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return "0:00";
  const total = Math.max(0, Math.round(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = total % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function formatDb(value: number, suffix = "dB"): string {
  return Number.isFinite(value) ? `${value.toFixed(1)} ${suffix}` : "—";
}

function fft(re: Float64Array, im: Float64Array): void {
  const length = re.length;
  for (let index = 1, reversed = 0; index < length; index += 1) {
    let bit = length >> 1;
    for (; reversed & bit; bit >>= 1) reversed ^= bit;
    reversed ^= bit;
    if (index < reversed) {
      [re[index], re[reversed]] = [re[reversed], re[index]];
      [im[index], im[reversed]] = [im[reversed], im[index]];
    }
  }
  for (let span = 2; span <= length; span <<= 1) {
    const angle = (-2 * Math.PI) / span;
    const wRe = Math.cos(angle);
    const wIm = Math.sin(angle);
    for (let start = 0; start < length; start += span) {
      let cRe = 1;
      let cIm = 0;
      for (let offset = 0; offset < span / 2; offset += 1) {
        const left = start + offset;
        const right = left + span / 2;
        const tRe = re[right] * cRe - im[right] * cIm;
        const tIm = re[right] * cIm + im[right] * cRe;
        re[right] = re[left] - tRe;
        im[right] = im[left] - tIm;
        re[left] += tRe;
        im[left] += tIm;
        const nextRe = cRe * wRe - cIm * wIm;
        cIm = cRe * wIm + cIm * wRe;
        cRe = nextRe;
      }
    }
  }
}

export function drawSpectrogram(
  canvas: HTMLCanvasElement,
  buffer: AudioBuffer,
  width = 640,
  height = 180,
): void {
  const size = 1024;
  const channel = buffer.getChannelData(0);
  const columns = Math.max(1, Math.min(width, Math.floor(channel.length / size)));
  canvas.width = columns;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return;
  const image = context.createImageData(columns, height);
  const re = new Float64Array(size);
  const im = new Float64Array(size);
  const window = new Float64Array(size);
  for (let index = 0; index < size; index += 1) {
    window[index] = 0.5 - 0.5 * Math.cos((2 * Math.PI * index) / (size - 1));
  }

  for (let x = 0; x < columns; x += 1) {
    const start = Math.floor((x / columns) * Math.max(0, channel.length - size));
    for (let index = 0; index < size; index += 1) {
      re[index] = channel[start + index] * window[index];
      im[index] = 0;
    }
    fft(re, im);
    for (let y = 0; y < height; y += 1) {
      const bin = Math.floor(((height - 1 - y) / height) * (size / 2));
      const magnitude = Math.hypot(re[bin], im[bin]) / size;
      const db = 20 * Math.log10(magnitude + 1e-8);
      const strength = Math.max(0, Math.min(1, (db + 85) / 85));
      const offset = (y * columns + x) * 4;
      image.data[offset] = 88 + Math.round(140 * strength);
      image.data[offset + 1] = 28 + Math.round(60 * strength);
      image.data[offset + 2] = 120 + Math.round(110 * strength);
      image.data[offset + 3] = 255;
    }
  }

  context.putImageData(image, 0, 0);
}
