export type FileKind =
  | "image"
  | "audio"
  | "video"
  | "document"
  | "archive"
  | "font"
  | "code"
  | "other";

export type DetectedType = {
  name: string;
  mime: string;
  extension: string;
  kind: FileKind;
};

export type Detection = {
  detected: DetectedType | null;
  text: boolean;
  mismatch: string;
  head: Uint8Array;
};

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false;
  return signature.every((value, index) => bytes[offset + index] === value);
}

function ascii(bytes: Uint8Array, offset: number, length: number): string {
  let text = "";
  for (let index = offset; index < offset + length && index < bytes.length; index += 1) {
    text += String.fromCharCode(bytes[index]);
  }
  return text;
}

const TYPES = {
  png: { name: "PNG image", mime: "image/png", extension: "png", kind: "image" },
  jpeg: { name: "JPEG image", mime: "image/jpeg", extension: "jpg", kind: "image" },
  gif: { name: "GIF image", mime: "image/gif", extension: "gif", kind: "image" },
  webp: { name: "WebP image", mime: "image/webp", extension: "webp", kind: "image" },
  bmp: { name: "Bitmap image", mime: "image/bmp", extension: "bmp", kind: "image" },
  tiff: { name: "TIFF image", mime: "image/tiff", extension: "tiff", kind: "image" },
  ico: { name: "Icon", mime: "image/x-icon", extension: "ico", kind: "image" },
  heic: { name: "HEIC image", mime: "image/heic", extension: "heic", kind: "image" },
  avif: { name: "AVIF image", mime: "image/avif", extension: "avif", kind: "image" },
  psd: { name: "Photoshop document", mime: "image/vnd.adobe.photoshop", extension: "psd", kind: "image" },
  pdf: { name: "PDF document", mime: "application/pdf", extension: "pdf", kind: "document" },
  zip: { name: "ZIP archive", mime: "application/zip", extension: "zip", kind: "archive" },
  gzip: { name: "Gzip archive", mime: "application/gzip", extension: "gz", kind: "archive" },
  bzip2: { name: "Bzip2 archive", mime: "application/x-bzip2", extension: "bz2", kind: "archive" },
  xz: { name: "XZ archive", mime: "application/x-xz", extension: "xz", kind: "archive" },
  sevenZip: { name: "7-Zip archive", mime: "application/x-7z-compressed", extension: "7z", kind: "archive" },
  rar: { name: "RAR archive", mime: "application/vnd.rar", extension: "rar", kind: "archive" },
  zstd: { name: "Zstandard archive", mime: "application/zstd", extension: "zst", kind: "archive" },
  mp3: { name: "MP3 audio", mime: "audio/mpeg", extension: "mp3", kind: "audio" },
  flac: { name: "FLAC audio", mime: "audio/flac", extension: "flac", kind: "audio" },
  ogg: { name: "Ogg audio", mime: "audio/ogg", extension: "ogg", kind: "audio" },
  wav: { name: "WAV audio", mime: "audio/wav", extension: "wav", kind: "audio" },
  m4a: { name: "M4A audio", mime: "audio/mp4", extension: "m4a", kind: "audio" },
  mp4: { name: "MP4 video", mime: "video/mp4", extension: "mp4", kind: "video" },
  mov: { name: "QuickTime video", mime: "video/quicktime", extension: "mov", kind: "video" },
  webm: { name: "WebM video", mime: "video/webm", extension: "webm", kind: "video" },
  woff: { name: "WOFF font", mime: "font/woff", extension: "woff", kind: "font" },
  woff2: { name: "WOFF2 font", mime: "font/woff2", extension: "woff2", kind: "font" },
  ttf: { name: "TrueType font", mime: "font/ttf", extension: "ttf", kind: "font" },
  otf: { name: "OpenType font", mime: "font/otf", extension: "otf", kind: "font" },
  sqlite: { name: "SQLite database", mime: "application/vnd.sqlite3", extension: "sqlite", kind: "other" },
  elf: { name: "Executable and linkable file", mime: "application/x-elf", extension: "elf", kind: "other" },
  pe: { name: "Windows executable", mime: "application/vnd.microsoft.portable-executable", extension: "exe", kind: "other" },
  wasm: { name: "WebAssembly module", mime: "application/wasm", extension: "wasm", kind: "code" },
} satisfies Record<string, DetectedType>;

const BRANDS: Record<string, DetectedType> = {
  heic: TYPES.heic,
  heix: TYPES.heic,
  hevc: TYPES.heic,
  mif1: TYPES.heic,
  avif: TYPES.avif,
  qt: TYPES.mov,
  M4A: TYPES.m4a,
  "M4V": TYPES.mp4,
  isom: TYPES.mp4,
  iso2: TYPES.mp4,
  mp41: TYPES.mp4,
  mp42: TYPES.mp4,
  avc1: TYPES.mp4,
  dash: TYPES.mp4,
};

export function detectBytes(bytes: Uint8Array): DetectedType | null {
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47])) return TYPES.png;
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return TYPES.jpeg;
  if (startsWith(bytes, [0x47, 0x49, 0x46, 0x38])) return TYPES.gif;
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return TYPES.webp;
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WAVE") return TYPES.wav;
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46])) return TYPES.pdf;
  if (ascii(bytes, 0, 4) === "PK\u0003\u0004" || ascii(bytes, 0, 4) === "PK\u0005\u0006") return TYPES.zip;
  if (startsWith(bytes, [0x1f, 0x8b])) return TYPES.gzip;
  if (startsWith(bytes, [0x42, 0x5a, 0x68])) return TYPES.bzip2;
  if (startsWith(bytes, [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00])) return TYPES.xz;
  if (startsWith(bytes, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c])) return TYPES.sevenZip;
  if (ascii(bytes, 0, 4) === "Rar!") return TYPES.rar;
  if (startsWith(bytes, [0x28, 0xb5, 0x2f, 0xfd])) return TYPES.zstd;
  if (ascii(bytes, 0, 3) === "ID3") return TYPES.mp3;
  if (startsWith(bytes, [0xff, 0xfb]) || startsWith(bytes, [0xff, 0xf3]) || startsWith(bytes, [0xff, 0xf2])) {
    return TYPES.mp3;
  }
  if (ascii(bytes, 0, 4) === "fLaC") return TYPES.flac;
  if (ascii(bytes, 0, 4) === "OggS") return TYPES.ogg;
  if (ascii(bytes, 4, 4) === "ftyp") {
    const brand = ascii(bytes, 8, 4);
    return BRANDS[brand] ?? TYPES.mp4;
  }
  if (startsWith(bytes, [0x1a, 0x45, 0xdf, 0xa3])) return TYPES.webm;
  if (startsWith(bytes, [0x49, 0x49, 0x2a, 0x00]) || startsWith(bytes, [0x4d, 0x4d, 0x00, 0x2a])) {
    return TYPES.tiff;
  }
  if (ascii(bytes, 0, 2) === "BM") return TYPES.bmp;
  if (startsWith(bytes, [0x00, 0x00, 0x01, 0x00])) return TYPES.ico;
  if (ascii(bytes, 0, 4) === "wOFF") return TYPES.woff;
  if (ascii(bytes, 0, 4) === "wOF2") return TYPES.woff2;
  if (startsWith(bytes, [0x00, 0x01, 0x00, 0x00]) || ascii(bytes, 0, 4) === "true") return TYPES.ttf;
  if (ascii(bytes, 0, 4) === "OTTO") return TYPES.otf;
  if (ascii(bytes, 0, 15) === "SQLite format 3") return TYPES.sqlite;
  if (startsWith(bytes, [0x7f, 0x45, 0x4c, 0x46])) return TYPES.elf;
  if (ascii(bytes, 0, 2) === "MZ") return TYPES.pe;
  if (startsWith(bytes, [0x00, 0x61, 0x73, 0x6d])) return TYPES.wasm;
  if (ascii(bytes, 0, 4) === "8BPS") return TYPES.psd;
  return null;
}

export function looksLikeText(bytes: Uint8Array): boolean {
  if (!bytes.length) return false;
  const sample = bytes.subarray(0, Math.min(bytes.length, 2048));
  let printable = 0;
  for (const value of sample) {
    if (value === 9 || value === 10 || value === 13 || (value >= 32 && value < 127) || value >= 160) {
      printable += 1;
    }
  }
  return printable / sample.length > 0.95;
}

export function describeText(bytes: Uint8Array): DetectedType | null {
  const head = ascii(bytes, 0, 400).trimStart().toLowerCase();
  if (head.startsWith("<svg")) return { name: "SVG image", mime: "image/svg+xml", extension: "svg", kind: "image" };
  if (head.startsWith("<?xml")) return { name: "XML document", mime: "application/xml", extension: "xml", kind: "code" };
  if (head.startsWith("<!doctype html") || head.startsWith("<html")) {
    return { name: "HTML document", mime: "text/html", extension: "html", kind: "code" };
  }
  if (head.startsWith("{") || head.startsWith("[")) {
    try {
      JSON.parse(new TextDecoder().decode(bytes.subarray(0, Math.min(bytes.length, 20000))));
      return { name: "JSON data", mime: "application/json", extension: "json", kind: "code" };
    } catch {
      return { name: "Plain text", mime: "text/plain", extension: "txt", kind: "code" };
    }
  }
  return { name: "Plain text", mime: "text/plain", extension: "txt", kind: "code" };
}

export function detectFile(bytes: Uint8Array, filename: string): Detection {
  const detected = detectBytes(bytes);
  const text = !detected && looksLikeText(bytes);
  const resolved = detected ?? (text ? describeText(bytes) : null);
  const extension = filename.includes(".")
    ? filename.slice(filename.lastIndexOf(".") + 1).toLowerCase()
    : "";

  let mismatch = "";
  if (resolved) {
    const known = [resolved.extension];
    if (resolved.extension === "jpg") known.push("jpeg", "jpe");
    if (resolved.extension === "tiff") known.push("tif");
    if (resolved.extension === "mpeg") known.push("mp3");
    if (extension && !known.includes(extension)) {
      mismatch = `The name says .${extension}, but the bytes say ${resolved.name}.`;
    }
  }

  return { detected: resolved, text, mismatch, head: bytes.subarray(0, 160) };
}

export function hexDump(bytes: Uint8Array): string {
  const lines: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += 16) {
    const line = Array.from(bytes.subarray(offset, offset + 16));
    const hex = line.map((value) => value.toString(16).padStart(2, "0")).join(" ").padEnd(47, " ");
    const chars = line
      .map((value) => (value >= 32 && value < 127 ? String.fromCharCode(value) : "."))
      .join("");
    lines.push(`${offset.toString(16).padStart(6, "0")}  ${hex}  ${chars}`);
  }
  return lines.join("\n");
}
