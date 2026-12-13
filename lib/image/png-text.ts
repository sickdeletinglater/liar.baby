export const PNG_TEXT_FIELDS = [
  "Description",
  "Author",
  "Copyright",
  "Software",
  "Creation Time",
] as const;

export type PngTextField = (typeof PNG_TEXT_FIELDS)[number];
export type PngTextValues = Partial<Record<PngTextField, string>>;

type Chunk = {
  type: string;
  start: number;
  end: number;
  dataStart: number;
  dataLength: number;
};

const SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const textChunks = new Set(["tEXt", "iTXt", "zTXt"]);

function isField(value: string): value is PngTextField {
  return (PNG_TEXT_FIELDS as readonly string[]).includes(value);
}

function ascii(data: Uint8Array, start: number, length: number): string {
  let out = "";
  for (let index = 0; index < length; index += 1) out += String.fromCharCode(data[start + index]!);
  return out;
}

function latin1(data: Uint8Array): string {
  let out = "";
  for (const byte of data) out += String.fromCharCode(byte);
  return out;
}

function latin1Bytes(text: string): Uint8Array {
  const out = new Uint8Array(text.length);
  for (let index = 0; index < text.length; index += 1) out[index] = text.charCodeAt(index) & 0xff;
  return out;
}

function concat(parts: Uint8Array[]): Uint8Array {
  const size = parts.reduce((total, part) => total + part.length, 0);
  const out = new Uint8Array(size);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

function uint32(value: number): Uint8Array {
  const out = new Uint8Array(4);
  new DataView(out.buffer).setUint32(0, value);
  return out;
}

let crcTable: Uint32Array | null = null;

function crc32(bytes: Uint8Array): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let index = 0; index < 256; index += 1) {
      let value = index;
      for (let bit = 0; bit < 8; bit += 1) {
        value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
      }
      crcTable[index] = value >>> 0;
    }
  }

  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff]! ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function parseChunks(data: Uint8Array): Chunk[] {
  if (data.length < 8) throw new Error("This is not a PNG file.");
  for (let index = 0; index < SIGNATURE.length; index += 1) {
    if (data[index] !== SIGNATURE[index]) throw new Error("This is not a PNG file.");
  }

  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const chunks: Chunk[] = [];
  let offset = 8;
  let ended = false;

  while (offset + 12 <= data.length) {
    const dataLength = view.getUint32(offset);
    if (dataLength > data.length - offset - 12) throw new Error("The PNG data is incomplete.");
    const type = ascii(data, offset + 4, 4);
    const end = offset + 12 + dataLength;
    chunks.push({ type, start: offset, end, dataStart: offset + 8, dataLength });
    offset = end;
    if (type === "IEND") {
      ended = true;
      break;
    }
  }

  if (!ended) throw new Error("The PNG is missing its end chunk.");
  return chunks;
}

function keywordOf(data: Uint8Array, chunk: Chunk): string | null {
  const body = data.subarray(chunk.dataStart, chunk.dataStart + chunk.dataLength);
  const end = body.indexOf(0);
  return end > 0 ? latin1(body.subarray(0, end)) : null;
}

function textOf(data: Uint8Array, chunk: Chunk): { keyword: string; text: string } | null {
  if (chunk.type !== "tEXt" && chunk.type !== "iTXt") return null;
  const body = data.subarray(chunk.dataStart, chunk.dataStart + chunk.dataLength);
  const keyEnd = body.indexOf(0);
  if (keyEnd <= 0) return null;
  const keyword = latin1(body.subarray(0, keyEnd));

  if (chunk.type === "tEXt") return { keyword, text: latin1(body.subarray(keyEnd + 1)) };

  let at = keyEnd + 1;
  if (at + 2 > body.length || body[at] !== 0 || body[at + 1] !== 0) return null;
  at += 2;

  const languageEnd = body.indexOf(0, at);
  if (languageEnd < 0) return null;
  at = languageEnd + 1;
  const translatedEnd = body.indexOf(0, at);
  if (translatedEnd < 0) return null;
  at = translatedEnd + 1;

  try {
    return { keyword, text: new TextDecoder("utf-8").decode(body.subarray(at)) };
  } catch {
    return null;
  }
}

function makeChunk(type: string, data: Uint8Array): Uint8Array {
  const body = concat([new TextEncoder().encode(type), data]);
  return concat([uint32(data.length), body, uint32(crc32(body))]);
}

function makeTextChunk(field: PngTextField, value: string): Uint8Array {
  const data = concat([
    latin1Bytes(field),
    new Uint8Array([0, 0, 0, 0, 0]),
    new TextEncoder().encode(value),
  ]);
  return makeChunk("iTXt", data);
}

export function readPngText(data: Uint8Array): PngTextValues {
  const values: PngTextValues = {};
  for (const chunk of parseChunks(data)) {
    const entry = textOf(data, chunk);
    if (entry && isField(entry.keyword)) values[entry.keyword] = entry.text;
  }
  return values;
}

export function writePngText(data: Uint8Array, values: PngTextValues): Uint8Array {
  const chunks = parseChunks(data);
  const pieces: Uint8Array[] = [data.slice(0, 8)];
  const additions: Uint8Array[] = [];

  for (const field of PNG_TEXT_FIELDS) {
    const value = values[field];
    if (value !== undefined && value.trim()) additions.push(makeTextChunk(field, value.trim()));
  }

  let inserted = false;
  let end = data.length;

  for (const chunk of chunks) {
    if (chunk.type === "IEND") {
      pieces.push(...additions);
      pieces.push(data.slice(chunk.start, chunk.end));
      inserted = true;
      end = chunk.end;
      break;
    }

    if (textChunks.has(chunk.type)) {
      const keyword = keywordOf(data, chunk);
      if (keyword && isField(keyword) && Object.prototype.hasOwnProperty.call(values, keyword)) continue;
    }

    pieces.push(data.slice(chunk.start, chunk.end));
  }

  if (!inserted) throw new Error("The PNG is missing its end chunk.");
  pieces.push(data.slice(end));
  return concat(pieces);
}
