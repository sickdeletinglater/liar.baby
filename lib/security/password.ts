import { compare, hash } from "bcryptjs";

export const BCRYPT_MIN_COST = 4;
export const BCRYPT_MAX_COST = 14;
export const PBKDF2_ITERATIONS = 210000;
const PBKDF2_PREFIX = "pbkdf2-sha256";

export function bcryptHash(password: string, cost: number): Promise<string> {
  const rounds = Math.min(BCRYPT_MAX_COST, Math.max(BCRYPT_MIN_COST, Math.round(cost)));
  return hash(password, rounds);
}

export function bcryptVerify(password: string, stored: string): Promise<boolean> {
  return compare(password, stored.trim());
}

export function bcryptCost(stored: string): number | null {
  const match = stored.trim().match(/^\$2[aby]?\$(\d{2})\$/);
  return match ? Number(match[1]) : null;
}

export function looksLikeBcrypt(value: string): boolean {
  return /^\$2[aby]?\$\d{2}\$[./A-Za-z0-9]{53}$/.test(value.trim());
}

function base64(bytes: Uint8Array): string {
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text);
}

function fromBase64(value: string): Uint8Array | null {
  try {
    const raw = atob(value);
    const bytes = new Uint8Array(raw.length);
    for (let index = 0; index < raw.length; index += 1) bytes[index] = raw.charCodeAt(index);
    return bytes;
  } catch {
    return null;
  }
}

async function derive(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as unknown as BufferSource, iterations },
    key,
    256,
  );
  return new Uint8Array(bits);
}

export async function pbkdf2Hash(password: string, iterations = PBKDF2_ITERATIONS): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await derive(password, salt, iterations);
  return `${PBKDF2_PREFIX}$${iterations}$${base64(salt)}$${base64(derived)}`;
}

export function looksLikePbkdf2(value: string): boolean {
  return new RegExp(`^${PBKDF2_PREFIX}\\$\\d+\\$[A-Za-z0-9+/=]+\\$[A-Za-z0-9+/=]+$`).test(value.trim());
}

export async function pbkdf2Verify(password: string, stored: string): Promise<boolean> {
  const parts = stored.trim().split("$");
  if (parts.length !== 4 || parts[0] !== PBKDF2_PREFIX) return false;
  const iterations = Number(parts[1]);
  const salt = fromBase64(parts[2]);
  const expected = fromBase64(parts[3]);
  if (!Number.isFinite(iterations) || iterations <= 0 || !salt || !expected) return false;

  const actual = await derive(password, salt, iterations);
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let index = 0; index < actual.length; index += 1) diff |= actual[index] ^ expected[index];
  return diff === 0;
}

export function entropyBits(password: string): number {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 33;
  return pool > 0 ? password.length * Math.log2(pool) : 0;
}
