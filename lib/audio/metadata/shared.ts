export type CoverImage = {
  data: Uint8Array;
  mime: string;
};

export type AudioTags = {
  title: string;
  artist: string;
  album: string;
  albumArtist: string;
  year: string;
  genre: string;
  comment: string;
  copyright: string;
  track: string;
  composer: string;
  cover: CoverImage | null;
};

export type AudioFormat = "mp3" | "flac" | "wav";

export type TextField = Exclude<keyof AudioTags, "cover">;

export const EMPTY: AudioTags = {
  title: "",
  artist: "",
  album: "",
  albumArtist: "",
  year: "",
  genre: "",
  comment: "",
  copyright: "",
  track: "",
  composer: "",
  cover: null,
};

export const encoder = new TextEncoder();
export const utf8 = new TextDecoder("utf-8");
export const utf16 = new TextDecoder("utf-16le");
export const latin1 = new TextDecoder("iso-8859-1");

export function concat(parts: Uint8Array[]): Uint8Array {
  const length = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}

export function ascii(bytes: Uint8Array, start = 0, length = bytes.length - start): string {
  let text = "";
  for (let index = start; index < start + length; index += 1) {
    text += String.fromCharCode(bytes[index] ?? 0);
  }
  return text;
}

export function uint32be(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] ?? 0) << 24) |
    ((bytes[offset + 1] ?? 0) << 16) |
    ((bytes[offset + 2] ?? 0) << 8) |
    (bytes[offset + 3] ?? 0)
  ) >>> 0;
}

export function uint32le(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] ?? 0) |
    ((bytes[offset + 1] ?? 0) << 8) |
    ((bytes[offset + 2] ?? 0) << 16) |
    ((bytes[offset + 3] ?? 0) << 24)
  ) >>> 0;
}

export function uint24be(bytes: Uint8Array, offset: number): number {
  return ((bytes[offset] ?? 0) << 16) | ((bytes[offset + 1] ?? 0) << 8) | (bytes[offset + 2] ?? 0);
}

export function uint24beBytes(value: number): Uint8Array {
  return Uint8Array.of((value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff);
}

export function uint32leBytes(value: number): Uint8Array {
  return Uint8Array.of(value & 0xff, (value >> 8) & 0xff, (value >> 16) & 0xff, (value >> 24) & 0xff);
}

export function uint32beBytes(value: number): Uint8Array {
  return Uint8Array.of((value >> 24) & 0xff, (value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff);
}

export function cleanText(value: string): string {
  return value
    .replace(/\u0000+$/g, "")
    .split("\u0000")
    .filter(Boolean)
    .join(" / ")
    .trim();
}
