import {
  EMPTY,
  ascii,
  concat,
  encoder,
  uint24be,
  uint24beBytes,
  uint32be,
  uint32beBytes,
  uint32le,
  uint32leBytes,
  utf8,
  type AudioTags,
  type CoverImage,
  type TextField,
} from "./shared";

type FlacBlock = {
  type: number;
  data: Uint8Array;
  last: boolean;
};

function parseFlac(bytes: Uint8Array): { blocks: FlacBlock[]; audio: Uint8Array } {
  if (ascii(bytes, 0, 4) !== "fLaC") throw new Error("This is not a FLAC file.");
  const blocks: FlacBlock[] = [];
  let offset = 4;
  while (offset + 4 <= bytes.length) {
    const header = bytes[offset] ?? 0;
    const type = header & 0x7f;
    const last = Boolean(header & 0x80);
    const length = uint24be(bytes, offset + 1);
    const end = offset + 4 + length;
    if (end > bytes.length) throw new Error("The FLAC metadata is incomplete.");
    blocks.push({ type, data: bytes.slice(offset + 4, end), last });
    offset = end;
    if (last) break;
  }
  if (!blocks.length) throw new Error("The FLAC file has no metadata blocks.");
  return { blocks, audio: bytes.subarray(offset) };
}

function parseVorbis(data: Uint8Array): { vendor: string; values: Map<string, string> } {
  const values = new Map<string, string>();
  if (data.length < 8) return { vendor: "liar.baby", values };
  let offset = 0;
  const vendorLength = uint32le(data, offset);
  offset += 4;
  if (offset + vendorLength + 4 > data.length) return { vendor: "liar.baby", values };
  const vendor = utf8.decode(data.subarray(offset, offset + vendorLength));
  offset += vendorLength;
  const count = uint32le(data, offset);
  offset += 4;
  for (let index = 0; index < count && offset + 4 <= data.length; index += 1) {
    const length = uint32le(data, offset);
    offset += 4;
    if (offset + length > data.length) break;
    const entry = utf8.decode(data.subarray(offset, offset + length));
    offset += length;
    const split = entry.indexOf("=");
    if (split > 0) {
      values.set(entry.slice(0, split).toUpperCase(), entry.slice(split + 1));
    }
  }
  return { vendor: vendor || "liar.baby", values };
}

function buildVorbis(vendor: string, entries: string[]): Uint8Array {
  const vendorBytes = encoder.encode(vendor || "liar.baby");
  const parts: Uint8Array[] = [uint32leBytes(vendorBytes.length), vendorBytes, uint32leBytes(entries.length)];
  for (const entry of entries) {
    const bytes = encoder.encode(entry);
    parts.push(uint32leBytes(bytes.length), bytes);
  }
  return concat(parts);
}

function flacCover(data: Uint8Array): CoverImage | null {
  if (data.length < 32) return null;
  let offset = 0;
  const type = uint32be(data, offset);
  offset += 4;
  if (type !== 3) return null;
  const mimeLength = uint32be(data, offset);
  offset += 4;
  if (offset + mimeLength > data.length) return null;
  const mime = ascii(data, offset, mimeLength) || "image/jpeg";
  offset += mimeLength;
  const descriptionLength = uint32be(data, offset);
  offset += 4 + descriptionLength;
  offset += 16;
  if (offset + 4 > data.length) return null;
  const length = uint32be(data, offset);
  offset += 4;
  if (offset + length > data.length) return null;
  return { mime, data: data.slice(offset, offset + length) };
}

function buildFlacCover(cover: CoverImage): Uint8Array {
  const mime = encoder.encode(cover.mime || "image/jpeg");
  return concat([
    uint32beBytes(3),
    uint32beBytes(mime.length),
    mime,
    uint32beBytes(0),
    uint32beBytes(0),
    uint32beBytes(0),
    uint32beBytes(0),
    uint32beBytes(0),
    uint32beBytes(cover.data.length),
    cover.data,
  ]);
}

const FLAC_KEYS: Record<string, TextField> = {
  TITLE: "title",
  ARTIST: "artist",
  ALBUM: "album",
  ALBUMARTIST: "albumArtist",
  DATE: "year",
  GENRE: "genre",
  COMMENT: "comment",
  COPYRIGHT: "copyright",
  TRACKNUMBER: "track",
  COMPOSER: "composer",
};

export function readFlac(bytes: Uint8Array): AudioTags {
  const fields = { ...EMPTY };
  for (const block of parseFlac(bytes).blocks) {
    if (block.type === 4) {
      const { values } = parseVorbis(block.data);
      for (const [key, field] of Object.entries(FLAC_KEYS)) {
        const value = values.get(key);
        if (value) fields[field] = value;
      }
    } else if (block.type === 6 && !fields.cover) {
      fields.cover = flacCover(block.data);
    }
  }
  return fields;
}

export function writeFlac(bytes: Uint8Array, tags: AudioTags): Uint8Array {
  const parsed = parseFlac(bytes);
  const blocks = parsed.blocks;
  const oldComment = blocks.find((block) => block.type === 4);
  const old = oldComment ? parseVorbis(oldComment.data) : { vendor: "liar.baby", values: new Map() };
  const preserved: string[] = [];
  const known = new Set(Object.keys(FLAC_KEYS));
  for (const [key, value] of old.values) {
    if (!known.has(key)) preserved.push(`${key}=${value}`);
  }
  for (const [key, field] of Object.entries(FLAC_KEYS)) {
    const value = tags[field];
    if (typeof value === "string" && value.trim()) preserved.push(`${key}=${value.trim()}`);
  }

  const output: FlacBlock[] = blocks.filter((block) => block.type !== 4 && block.type !== 6);
  output.push({ type: 4, data: buildVorbis(old.vendor, preserved), last: false });
  if (tags.cover) output.push({ type: 6, data: buildFlacCover(tags.cover), last: false });

  const parts: Uint8Array[] = [encoder.encode("fLaC")];
  output.forEach((block, index) => {
    const header = new Uint8Array(4);
    header[0] = (index === output.length - 1 ? 0x80 : 0) | (block.type & 0x7f);
    header.set(uint24beBytes(block.data.length), 1);
    parts.push(header, block.data);
  });
  parts.push(parsed.audio);
  return concat(parts);
}
