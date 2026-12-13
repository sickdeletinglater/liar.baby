import { audioContext } from "./tools";

export type Segment = { start: number; end: number };

export type ChannelMode = "swap" | "left" | "right" | "mono";

export function bufferFrom(channels: Float32Array[], sampleRate: number): AudioBuffer {
  const length = Math.max(0, channels[0]?.length ?? 0);
  const buffer = new AudioBuffer({
    length: Math.max(1, length),
    sampleRate,
    numberOfChannels: Math.max(1, channels.length),
  });
  channels.forEach((data, index) => buffer.copyToChannel(new Float32Array(data), index));
  return buffer;
}

export function reverseBuffer(buffer: AudioBuffer): AudioBuffer {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, index) => {
    const source = buffer.getChannelData(index);
    const reversed = new Float32Array(source.length);
    for (let frame = 0; frame < source.length; frame += 1) {
      reversed[frame] = source[source.length - 1 - frame];
    }
    return reversed;
  });
  return bufferFrom(channels, buffer.sampleRate);
}

export function remixChannels(buffer: AudioBuffer, mode: ChannelMode): AudioBuffer {
  const left = buffer.getChannelData(0);
  const right = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : left;

  if (mode === "swap") {
    return bufferFrom([right, left], buffer.sampleRate);
  }

  if (mode === "mono") {
    const mixed = new Float32Array(left.length);
    for (let frame = 0; frame < left.length; frame += 1) {
      let sum = 0;
      for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
        sum += buffer.getChannelData(channel)[frame];
      }
      mixed[frame] = sum / buffer.numberOfChannels;
    }
    return bufferFrom([mixed], buffer.sampleRate);
  }

  return bufferFrom([mode === "right" ? right : left], buffer.sampleRate);
}

export async function resampleBuffer(buffer: AudioBuffer, sampleRate: number): Promise<AudioBuffer> {
  if (Math.round(sampleRate) === buffer.sampleRate) return buffer;
  const channels = Math.min(2, buffer.numberOfChannels);
  const offline = new OfflineAudioContext(
    channels,
    Math.max(1, Math.ceil(buffer.duration * sampleRate)),
    sampleRate,
  );
  const source = offline.createBufferSource();
  source.buffer = buffer;
  source.connect(offline.destination);
  source.start();
  return offline.startRendering();
}

export async function joinBuffers(buffers: AudioBuffer[], gapSeconds: number): Promise<AudioBuffer> {
  if (!buffers.length) throw new Error("Add at least one file.");
  const sampleRate = Math.max(...buffers.map((buffer) => buffer.sampleRate));
  const channels = Math.max(...buffers.map((buffer) => Math.min(2, buffer.numberOfChannels)));
  const parts = await Promise.all(buffers.map((buffer) => resampleBuffer(buffer, sampleRate)));
  const gap = Math.max(0, Math.round(gapSeconds * sampleRate));
  const total =
    parts.reduce((frames, part) => frames + part.length, 0) + gap * Math.max(0, parts.length - 1);
  const output = new AudioBuffer({
    length: Math.max(1, total),
    sampleRate,
    numberOfChannels: channels,
  });

  let offset = 0;
  parts.forEach((part, index) => {
    for (let channel = 0; channel < channels; channel += 1) {
      const data = part.getChannelData(Math.min(channel, part.numberOfChannels - 1));
      output.copyToChannel(data, channel, offset);
    }
    offset += part.length;
    if (index < parts.length - 1) offset += gap;
  });

  return output;
}

const WINDOW_SECONDS = 0.02;

export function loudSegments(
  buffer: AudioBuffer,
  thresholdDb: number,
  minSilence = 0.4,
): Segment[] {
  const frames = buffer.length;
  const step = Math.max(1, Math.round(buffer.sampleRate * WINDOW_SECONDS));
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, index) =>
    buffer.getChannelData(index),
  );
  const runs: Segment[] = [];
  let runStart = -1;

  for (let start = 0; start < frames; start += step) {
    const end = Math.min(frames, start + step);
    let sum = 0;
    for (const data of channels) {
      for (let frame = start; frame < end; frame += 1) sum += data[frame] * data[frame];
    }
    const rms = Math.sqrt(sum / ((end - start) * channels.length));
    const loud = rms > 0 && 20 * Math.log10(rms) > thresholdDb;
    if (loud && runStart < 0) runStart = start;
    if (!loud && runStart >= 0) {
      runs.push({ start: runStart, end: start });
      runStart = -1;
    }
  }

  if (runStart >= 0) runs.push({ start: runStart, end: frames });

  const merged: Segment[] = [];
  for (const run of runs) {
    const last = merged[merged.length - 1];
    if (last && (run.start - last.end) / buffer.sampleRate < minSilence) {
      last.end = run.end;
    } else {
      merged.push({ ...run });
    }
  }
  return merged;
}

export function renderSegments(
  buffer: AudioBuffer,
  segments: Segment[],
  gapSeconds = 0,
): AudioBuffer {
  const rate = buffer.sampleRate;
  const gap = Math.max(0, Math.round(gapSeconds * rate));
  const kept = segments.filter((segment) => segment.end > segment.start);
  const lengths = kept.map((segment, index) => {
    const limit = index < kept.length - 1 ? kept[index + 1].start : buffer.length;
    return segment.end - segment.start + Math.min(gap, Math.max(0, limit - segment.end));
  });
  const total = lengths.reduce((frames, length) => frames + length, 0);
  const output = new AudioBuffer({
    length: Math.max(1, total),
    sampleRate: rate,
    numberOfChannels: buffer.numberOfChannels,
  });
  const fade = Math.min(Math.round(rate * 0.005), Math.floor(Math.max(1, total) / 4));

  let offset = 0;
  kept.forEach((segment, index) => {
    const length = Math.max(1, lengths[index]);
    for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
      const source = buffer.getChannelData(channel);
      const data = new Float32Array(length);
      data.set(source.subarray(segment.start, Math.min(buffer.length, segment.start + length)));
      for (let frame = 0; frame < fade; frame += 1) {
        const gain = frame / fade;
        data[frame] *= gain;
        data[length - 1 - frame] *= gain;
      }
      output.copyToChannel(data, channel, offset);
    }
    offset += length;
  });

  return output;
}

export function playBuffer(buffer: AudioBuffer, onEnd: () => void): () => void {
  const context = audioContext();
  void context.resume();
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.onended = onEnd;
  source.start();
  return () => {
    source.onended = null;
    try {
      source.stop();
    } catch {
      return;
    }
  };
}
