import { bytesToBase64, toBase64Url } from "@/lib/text/base64";

function encodeJson(value: unknown): string {
  return toBase64Url(bytesToBase64(new TextEncoder().encode(JSON.stringify(value))));
}

export async function signJwt(header: unknown, payload: unknown, secret: string): Promise<string> {
  if (!secret) throw new Error("Add a secret to sign the token.");

  const unsigned = `${encodeJson(header)}.${encodeJson(payload)}`;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(unsigned));
  return `${unsigned}.${toBase64Url(bytesToBase64(new Uint8Array(signature)))}`;
}

export function randomSecret(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return bytesToBase64(bytes).replace(/=+$/, "");
}

export function readPayload(token: string): Record<string, unknown> | null {
  const part = token.split(".")[1];
  if (!part) return null;
  const normalized = part.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  try {
    const value = JSON.parse(new TextDecoder().decode(bytes)) as unknown;
    return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
