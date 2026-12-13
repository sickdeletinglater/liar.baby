const ENCODING = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

let lastTime = -1;
let lastRandom: Uint8Array | null = null;

function encodeBase32(bytes: Uint8Array, chars: number): string {
  const value = bytes.reduce((total, byte) => (total << 8n) | BigInt(byte), 0n);
  let output = "";
  for (let index = chars - 1; index >= 0; index -= 1) {
    output += ENCODING[Number((value >> BigInt(index * 5)) & 31n)];
  }
  return output;
}

function randomBytes(): Uint8Array {
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  return bytes;
}

function increment(bytes: Uint8Array): Uint8Array {
  const next = bytes.slice();
  for (let index = next.length - 1; index >= 0; index -= 1) {
    if (next[index] < 255) {
      next[index] += 1;
      return next;
    }
    next[index] = 0;
  }
  return randomBytes();
}

function encodeTime(time: number): string {
  const bytes = new Uint8Array(6);
  for (let index = 0; index < 6; index += 1) {
    bytes[5 - index] = (time / 2 ** (8 * index)) & 0xff;
  }
  return encodeBase32(bytes, 10);
}

export function ulid(options: { monotonic?: boolean } = {}): string {
  const now = Date.now();
  if (options.monotonic && lastRandom && now <= lastTime) {
    lastRandom = increment(lastRandom);
    lastTime = Math.max(now, lastTime);
    return encodeTime(lastTime) + encodeBase32(lastRandom, 16);
  }
  lastTime = now;
  lastRandom = randomBytes();
  return encodeTime(now) + encodeBase32(lastRandom, 16);
}

export function ulidTime(value: string): number | null {
  if (!/^[0-9A-HJKMNP-TV-Z]{26}$/i.test(value)) return null;
  let time = 0n;
  for (const char of value.slice(0, 10).toUpperCase()) {
    const digit = ENCODING.indexOf(char);
    if (digit < 0) return null;
    time = (time << 5n) | BigInt(digit);
  }
  return Number(time);
}
