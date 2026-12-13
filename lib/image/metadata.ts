export type ImageKind = "jpeg" | "png";

export type MetadataEntry = {
  label: string;
  detail: string;
};

export type MetadataReport = {
  format: ImageKind;
  entries: MetadataEntry[];
};

export type StripResult = {
  format: ImageKind;
  data: Uint8Array;
  removed: string[];
};

type JpegSegment = {
  marker: number;
  start: number;
  end: number;
  label?: string;
  detail?: string;
};

type PngChunk = {
  type: string;
  start: number;
  end: number;
  dataStart: number;
  dataLength: number;
  keyword?: string;
};

const JPEG_SIGNATURE = [0xff, 0xd8] as const;
const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10] as const;
const MIME: Record<ImageKind, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
};

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

function ascii(bytes: Uint8Array): string {
  let out = "";
  for (const byte of bytes) out += String.fromCharCode(byte);
  return out;
}

function startsWith(bytes: Uint8Array, signature: readonly number[]): boolean {
  if (bytes.length < signature.length) return false;
  return signature.every((value, index) => bytes[index] === value);
}

export function detectImageKind(bytes: Uint8Array): ImageKind | null {
  if (startsWith(bytes, JPEG_SIGNATURE)) return "jpeg";
  if (startsWith(bytes, PNG_SIGNATURE)) return "png";
  return null;
}

function jpegLabel(payload: Uint8Array): { label: string; detail: string } {
  const text = ascii(payload.subarray(0, Math.min(payload.length, 64)));
  if (text.startsWith("Exif")) return { label: "EXIF", detail: "Camera and capture data" };
  if (text.startsWith("http://ns.adobe.com/xap/1.0/")) return { label: "XMP", detail: "Adobe metadata packet" };
  if (text.startsWith("ICC_PROFILE")) return { label: "ICC", detail: "Colour profile" };
  if (text.startsWith("Photoshop 3.0")) return { label: "IPTC", detail: "Caption and credit data" };
  if (text.startsWith("Adobe")) return { label: "Adobe", detail: "Application marker" };
  return { label: "APP", detail: "Application metadata" };
}

function jpegSegments(data: Uint8Array): JpegSegment[] {
  const segments: JpegSegment[] = [];
  let offset = 2;
  while (offset + 3 < data.length) {
    if (data[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = data[offset + 1] ?? 0;
    if (marker === 0xda || marker === 0xd9) {
      segments.push({ marker, start: offset, end: data.length });
      break;
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      segments.push({ marker, start: offset, end: offset + 2 });
      offset += 2;
      continue;
    }
    const length = (data[offset + 2]! << 8) | data[offset + 3]!;
    if (length < 2 || offset + 2 + length > data.length) break;
    const start = offset;
    const end = offset + 2 + length;
    const segment: JpegSegment = { marker, start, end };
    if (marker >= 0xe0 && marker <= 0xef) {
      const payload = data.subarray(offset + 4, end);
      const info = jpegLabel(payload);
      segment.label = info.label;
      segment.detail = info.detail;
    } else if (marker === 0xfe) {
      segment.label = "Comment";
      segment.detail = "JPEG comment";
    }
    segments.push(segment);
    offset = end;
  }
  return segments;
}

function pngChunks(data: Uint8Array): PngChunk[] {
  if (!startsWith(data, PNG_SIGNATURE)) throw new Error("This is not a PNG file.");
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const chunks: PngChunk[] = [];
  let offset = 8;
  while (offset + 12 <= data.length) {
    const dataLength = view.getUint32(offset);
    if (dataLength > data.length - offset - 12) throw new Error("The PNG data is incomplete.");
    const type = ascii(data.subarray(offset + 4, offset + 8));
    const end = offset + 12 + dataLength;
    const chunk: PngChunk = {
      type,
      start: offset,
      end,
      dataStart: offset + 8,
      dataLength,
    };
    if (type === "tEXt" || type === "iTXt" || type === "zTXt") {
      const body = data.subarray(chunk.dataStart, chunk.dataStart + chunk.dataLength);
      const zero = body.indexOf(0);
      if (zero > 0) chunk.keyword = ascii(body.subarray(0, zero));
    }
    chunks.push(chunk);
    offset = end;
    if (type === "IEND") break;
  }
  return chunks;
}

function jpegReport(data: Uint8Array): MetadataEntry[] {
  const entries: MetadataEntry[] = [];
  for (const segment of jpegSegments(data)) {
    if (!segment.label) continue;
    entries.push({
      label: segment.label,
      detail: segment.label === "Comment" ? segment.detail ?? "Comment" : `${segment.detail ?? "Metadata"} · APP${segment.marker - 0xe0}`,
    });
  }
  return entries;
}

function pngReport(data: Uint8Array): MetadataEntry[] {
  const entries: MetadataEntry[] = [];
  for (const chunk of pngChunks(data)) {
    if (chunk.type === "tEXt" || chunk.type === "iTXt" || chunk.type === "zTXt") {
      entries.push({ label: chunk.keyword ?? chunk.type, detail: `PNG ${chunk.type} text` });
    } else if (chunk.type === "eXIf") {
      entries.push({ label: "EXIF", detail: "PNG EXIF block" });
    } else if (chunk.type === "iCCP") {
      entries.push({ label: "ICC", detail: "PNG colour profile" });
    } else if (chunk.type === "tIME") {
      entries.push({ label: "tIME", detail: "Last modification time" });
    }
  }
  return entries;
}

export function parseMetadata(data: Uint8Array): MetadataReport {
  const format = detectImageKind(data);
  if (!format) throw new Error("This tool supports JPG and PNG files.");
  return {
    format,
    entries: format === "jpeg" ? jpegReport(data) : pngReport(data),
  };
}

function stripJpeg(data: Uint8Array, keepColourProfile: boolean): { data: Uint8Array; removed: string[] } {
  const pieces: Uint8Array[] = [data.slice(0, 2)];
  const removed: string[] = [];

  for (const segment of jpegSegments(data)) {
    const isApp = segment.marker >= 0xe0 && segment.marker <= 0xef;
    const isComment = segment.marker === 0xfe;
    const isIcc = segment.label === "ICC";
    if (isApp || isComment) {
      if (isIcc && keepColourProfile) {
        pieces.push(data.slice(segment.start, segment.end));
      } else {
        if (segment.label) removed.push(segment.label);
      }
    } else {
      pieces.push(data.slice(segment.start, segment.end));
    }
  }

  return { data: concat(pieces), removed };
}

function stripPng(data: Uint8Array, keepColourProfile: boolean): { data: Uint8Array; removed: string[] } {
  const pieces: Uint8Array[] = [data.slice(0, 8)];
  const removed: string[] = [];
  const drop = new Set(["tEXt", "iTXt", "zTXt", "eXIf", "tIME"]);

  for (const chunk of pngChunks(data)) {
    if (chunk.type === "iCCP" && !keepColourProfile) {
      removed.push("ICC");
      continue;
    }
    if (drop.has(chunk.type)) {
      removed.push(chunk.keyword ?? chunk.type);
      continue;
    }
    pieces.push(data.slice(chunk.start, chunk.end));
  }

  return { data: concat(pieces), removed };
}

export function stripMetadata(data: Uint8Array, keepColourProfile = true): StripResult {
  const format = detectImageKind(data);
  if (!format) throw new Error("This tool supports JPG and PNG files.");
  const result = format === "jpeg" ? stripJpeg(data, keepColourProfile) : stripPng(data, keepColourProfile);
  return {
    format,
    data: result.data,
    removed: Array.from(new Set(result.removed)),
  };
}

export function mimeFor(kind: ImageKind): string {
  return MIME[kind];
}
