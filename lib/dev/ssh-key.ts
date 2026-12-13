import { base64ToBytes, bytesToBase64 } from "@/lib/text/base64";

export type SshKeyReport = {
  type: string;
  bits: number | null;
  comment: string;
  fingerprint: string;
  error: string;
};

const CURVE_BITS: Record<string, number> = {
  "ecdsa-sha2-nistp256": 256,
  "ecdsa-sha2-nistp384": 384,
  "ecdsa-sha2-nistp521": 521,
  "sk-ecdsa-sha2-nistp256@openssh.com": 256,
};

function readString(bytes: Uint8Array, offset: number): { value: Uint8Array; next: number } | null {
  if (offset + 4 > bytes.length) return null;
  const length =
    (bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3];
  if (length < 0 || offset + 4 + length > bytes.length) return null;
  return { value: bytes.subarray(offset + 4, offset + 4 + length), next: offset + 4 + length };
}

function bitLength(bytes: Uint8Array): number {
  let index = 0;
  while (index < bytes.length && bytes[index] === 0) index += 1;
  if (index === bytes.length) return 0;
  return (bytes.length - index - 1) * 8 + (32 - Math.clz32(bytes[index]));
}

function empty(error: string): SshKeyReport {
  return { type: "", bits: null, comment: "", fingerprint: "", error };
}

export async function inspectSshKey(input: string): Promise<SshKeyReport> {
  const text = input.trim();
  if (!text) return empty("");
  if (/PRIVATE KEY/.test(text)) {
    return empty("This is a private key. Paste the public key from the .pub file instead.");
  }

  const parts = text.split(/\s+/);
  if (parts.length < 2) return empty("Paste a full public key line: type, blob and comment.");

  let bytes: Uint8Array;
  try {
    bytes = base64ToBytes(parts[1]);
  } catch {
    return empty("The key blob is not valid base64.");
  }

  const first = readString(bytes, 0);
  if (!first) return empty("The key blob is too short or damaged.");

  const type = new TextDecoder().decode(first.value);
  let bits: number | null = null;

  if (type === "ssh-rsa") {
    const exponent = readString(bytes, first.next);
    const modulus = exponent ? readString(bytes, exponent.next) : null;
    bits = modulus ? bitLength(modulus.value) : null;
  } else if (type === "ssh-ed25519" || type === "sk-ssh-ed25519@openssh.com") {
    bits = 256;
  } else if (type === "ssh-dss") {
    const prime = readString(bytes, first.next);
    bits = prime ? bitLength(prime.value) : null;
  } else if (CURVE_BITS[type]) {
    bits = CURVE_BITS[type];
  }

  const digest = await crypto.subtle.digest("SHA-256", bytes.slice());
  const fingerprint = `SHA256:${bytesToBase64(new Uint8Array(digest)).replace(/=+$/, "")}`;

  return {
    type,
    bits,
    comment: parts.slice(2).join(" "),
    fingerprint,
    error: "",
  };
}
