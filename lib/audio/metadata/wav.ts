import {
  EMPTY,
  ascii,
  concat,
  encoder,
  uint32le,
  uint32leBytes,
  utf8,
  type AudioTags,
  type TextField,
} from "./shared";

const WAV_KEYS: Record<string, TextField> = {
  INAM: "title",
  IART: "artist",
  IPRD: "album",
  ICRD: "year",
  IGNR: "genre",
  ICMT: "comment",
  ICOP: "copyright",
  ITRK: "track",
};

export function readWav(bytes: Uint8Array): AudioTags {
  if (ascii(bytes, 0, 4) !== "RIFF" || ascii(bytes, 8, 4) !== "WAVE") {
    throw new Error("This is not a WAV file.");
  }
  const fields = { ...EMPTY };
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const id = ascii(bytes, offset, 4);
    const length = uint32le(bytes, offset + 4);
    const start = offset + 8;
    const end = start + length;
    if (end > bytes.length) break;
    if (id === "LIST" && ascii(bytes, start, 4) === "INFO") {
      let inner = start + 4;
      while (inner + 8 <= end) {
        const key = ascii(bytes, inner, 4);
        const size = uint32le(bytes, inner + 4);
        const textStart = inner + 8;
        if (textStart + size > end) break;
        const field = WAV_KEYS[key];
        if (field) fields[field] = utf8.decode(bytes.subarray(textStart, textStart + size)).replace(/\u0000+$/g, "");
        inner = textStart + size + (size % 2);
      }
    }
    offset = end + (length % 2);
  }
  return fields;
}

function wavChunk(id: string, data: Uint8Array): Uint8Array {
  const padding = data.length % 2 ? Uint8Array.of(0) : new Uint8Array(0);
  const header = new Uint8Array(8);
  for (let index = 0; index < 4; index += 1) header[index] = id.charCodeAt(index);
  header.set(uint32leBytes(data.length), 4);
  return concat([header, data, padding]);
}

export function writeWav(bytes: Uint8Array, tags: AudioTags): Uint8Array {
  if (ascii(bytes, 0, 4) !== "RIFF" || ascii(bytes, 8, 4) !== "WAVE") {
    throw new Error("This is not a WAV file.");
  }
  const chunks: { id: string; data: Uint8Array }[] = [];
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const id = ascii(bytes, offset, 4);
    const length = uint32le(bytes, offset + 4);
    const start = offset + 8;
    const end = start + length;
    if (end > bytes.length) break;
    chunks.push({ id, data: bytes.slice(start, end) });
    offset = end + (length % 2);
  }

  const info: Uint8Array[] = [];
  for (const [key, field] of Object.entries(WAV_KEYS)) {
    const value = tags[field];
    if (typeof value === "string" && value.trim()) {
      info.push(wavChunk(key, encoder.encode(value.trim())));
    }
  }
  const list = info.length ? wavChunk("LIST", concat([encoder.encode("INFO"), ...info])) : null;
  const output: Uint8Array[] = [encoder.encode("RIFF"), new Uint8Array(4), encoder.encode("WAVE")];
  let inserted = false;
  for (const chunk of chunks) {
    if (chunk.id === "LIST" && ascii(chunk.data, 0, 4) === "INFO") continue;
    if (!inserted && list && chunk.id === "data") {
      output.push(list);
      inserted = true;
    }
    output.push(wavChunk(chunk.id, chunk.data));
  }
  if (!inserted && list) output.push(list);
  const body = concat(output.slice(3));
  const result = concat([output[0]!, output[1]!, output[2]!, body]);
  const view = new DataView(result.buffer, result.byteOffset, result.byteLength);
  view.setUint32(4, body.length + 4, true);
  return result;
}
