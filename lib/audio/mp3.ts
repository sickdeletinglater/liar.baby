/** Encode a decoded AudioBuffer as MP3 with lamejs, in chunks so the page stays responsive. */

type Encoder = {
  encodeBuffer: (left: Int16Array, right?: Int16Array) => Uint8Array;
  flush: () => Uint8Array;
};

const RATES = [8000, 11025, 12000, 16000, 22050, 24000, 32000, 44100, 48000];

/** The encoder takes mono or stereo at a common rate, so re-render anything else. */
async function normalise(buffer: AudioBuffer): Promise<AudioBuffer> {
  const channels = Math.min(2, buffer.numberOfChannels);
  if (channels === buffer.numberOfChannels && RATES.includes(buffer.sampleRate)) return buffer;

  const rate = RATES.includes(buffer.sampleRate)
    ? buffer.sampleRate
    : buffer.sampleRate > 48000
      ? 48000
      : 44100;
  const context = new OfflineAudioContext(channels, Math.ceil(buffer.duration * rate), rate);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start();
  return context.startRendering();
}

function toInt16(channel: Float32Array): Int16Array {
  const output = new Int16Array(channel.length);
  for (let index = 0; index < channel.length; index += 1) {
    const sample = Math.max(-1, Math.min(1, channel[index]));
    output[index] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
  }
  return output;
}

export async function encodeMp3(
  buffer: AudioBuffer,
  kbps: number,
  onProgress?: (progress: number) => void,
): Promise<Blob> {
  const pcm = await normalise(buffer);
  const { Mp3Encoder } = await import("@breezystack/lamejs");
  const encoder = new Mp3Encoder(
    pcm.numberOfChannels > 1 ? 2 : 1,
    pcm.sampleRate,
    kbps,
  ) as Encoder;

  const left = toInt16(pcm.getChannelData(0));
  const right = pcm.numberOfChannels > 1 ? toInt16(pcm.getChannelData(1)) : undefined;

  const block = 1152 * 20;
  const parts: Uint8Array[] = [];
  for (let offset = 0; offset < left.length; offset += block) {
    const end = Math.min(offset + block, left.length);
    const chunk = encoder.encodeBuffer(left.subarray(offset, end), right?.subarray(offset, end));
    if (chunk.length) parts.push(chunk);
    if (offset % (block * 20) === 0) {
      onProgress?.(end / left.length);
      await new Promise((done) => setTimeout(done, 0));
    }
  }

  const tail = encoder.flush();
  if (tail.length) parts.push(tail);

  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const bytes = new Uint8Array(total);
  let at = 0;
  for (const part of parts) {
    bytes.set(part, at);
    at += part.length;
  }

  onProgress?.(1);
  return new Blob([bytes], { type: "audio/mpeg" });
}
