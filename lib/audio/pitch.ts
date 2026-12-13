const TAU = Math.PI * 2;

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
    const angle = -TAU / span;
    const wRe = Math.cos(angle);
    const wIm = Math.sin(angle);
    const half = span >> 1;
    for (let start = 0; start < length; start += span) {
      let cRe = 1;
      let cIm = 0;
      for (let offset = 0; offset < half; offset += 1) {
        const left = start + offset;
        const right = left + half;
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

function inverseFft(re: Float64Array, im: Float64Array): void {
  for (let index = 0; index < re.length; index += 1) im[index] = -im[index];
  fft(re, im);
  const scale = 1 / re.length;
  for (let index = 0; index < re.length; index += 1) {
    re[index] *= scale;
    im[index] *= -scale;
  }
}

function frameSize(sampleRate: number): number {
  if (sampleRate >= 32000) return 2048;
  if (sampleRate >= 16000) return 1024;
  return 512;
}

function resample(channel: Float32Array, factor: number): Float32Array {
  if (!channel.length) return new Float32Array(0);
  if (Math.abs(factor - 1) < 0.0001) return channel.slice();
  const length = Math.max(1, Math.round(channel.length / factor));
  const output = new Float32Array(length);
  const last = channel.length - 1;
  for (let index = 0; index < length; index += 1) {
    const position = index * factor;
    const base = Math.min(last, Math.floor(position));
    const next = Math.min(last, base + 1);
    const fraction = position - base;
    output[index] = channel[base] + (channel[next] - channel[base]) * fraction;
  }
  return output;
}

function timeStretch(channel: Float32Array, stretch: number, sampleRate: number): Float32Array {
  if (!channel.length) return new Float32Array(0);
  if (Math.abs(stretch - 1) < 0.0001) return channel.slice();

  const size = frameSize(sampleRate);
  const analysisHop = size >> 2;
  const synthesisHop = Math.max(1, Math.round(analysisHop * stretch));
  const expectedLength = Math.max(1, Math.round(channel.length * stretch));
  const output = new Float32Array(expectedLength + size);
  const weight = new Float32Array(expectedLength + size);
  const window = new Float64Array(size);
  for (let index = 0; index < size; index += 1) {
    window[index] = 0.5 - 0.5 * Math.cos((TAU * index) / (size - 1));
  }

  const re = new Float64Array(size);
  const im = new Float64Array(size);
  const lastPhase = new Float64Array((size >> 1) + 1);
  const sumPhase = new Float64Array((size >> 1) + 1);
  let inputPosition = 0;
  let outputPosition = 0;
  let first = true;

  while (inputPosition < channel.length && outputPosition < expectedLength + size) {
    for (let index = 0; index < size; index += 1) {
      const source = inputPosition + index;
      re[index] = source < channel.length ? channel[source] * window[index] : 0;
      im[index] = 0;
    }
    fft(re, im);

    for (let bin = 0; bin <= size >> 1; bin += 1) {
      const real = re[bin];
      const imaginary = im[bin];
      const magnitude = Math.hypot(real, imaginary);
      const phase = Math.atan2(imaginary, real);
      const omega = (TAU * bin) / size;

      if (first) {
        sumPhase[bin] = phase;
      } else {
        const delta = phase - lastPhase[bin] - omega * analysisHop;
        const wrapped = delta - TAU * Math.round(delta / TAU);
        sumPhase[bin] += (omega + wrapped / analysisHop) * synthesisHop;
      }

      lastPhase[bin] = phase;
      re[bin] = magnitude * Math.cos(sumPhase[bin]);
      im[bin] = magnitude * Math.sin(sumPhase[bin]);
    }

    for (let bin = 1; bin < size >> 1; bin += 1) {
      re[size - bin] = re[bin];
      im[size - bin] = -im[bin];
    }
    im[0] = 0;
    im[size >> 1] = 0;
    inverseFft(re, im);

    for (let index = 0; index < size; index += 1) {
      const target = outputPosition + index;
      if (target >= output.length) break;
      output[target] += re[index] * window[index];
      weight[target] += window[index] * window[index];
    }

    inputPosition += analysisHop;
    outputPosition += synthesisHop;
    first = false;
  }

  const result = new Float32Array(expectedLength);
  for (let index = 0; index < expectedLength; index += 1) {
    result[index] = weight[index] > 0.00000001 ? output[index] / weight[index] : 0;
  }
  return result;
}

export function shiftAudio(
  channels: Float32Array[],
  sampleRate: number,
  semitones: number,
  speed: number,
): Float32Array[] {
  const pitchFactor = Math.pow(2, semitones / 12);
  const safeSpeed = Math.max(0.1, speed);
  const stretch = pitchFactor / safeSpeed;

  const processed = channels.map((channel) => {
    const pitched =
      Math.abs(pitchFactor - 1) < 0.0001 ? channel.slice() : resample(channel, pitchFactor);
    return Math.abs(stretch - 1) < 0.0001
      ? pitched
      : timeStretch(pitched, stretch, sampleRate);
  });

  let peak = 0;
  for (const channel of processed) {
    for (const value of channel) peak = Math.max(peak, Math.abs(value));
  }
  if (peak > 0.98) {
    const gain = 0.98 / peak;
    for (const channel of processed) {
      for (let index = 0; index < channel.length; index += 1) channel[index] *= gain;
    }
  }

  return processed;
}
