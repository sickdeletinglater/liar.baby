import {
  EMPTY,
  ascii,
  concat,
  cleanText,
  encoder,
  latin1,
  uint32be,
  uint32beBytes,
  utf16,
  utf8,
  type AudioTags,
  type CoverImage,
  type TextField,
} from "./shared";

function syncSafe(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] ?? 0) & 0x7f) * 0x200000 +
    ((bytes[offset + 1] ?? 0) & 0x7f) * 0x4000 +
    ((bytes[offset + 2] ?? 0) & 0x7f) * 0x80 +
    ((bytes[offset + 3] ?? 0) & 0x7f)
  );
}

function syncSafeBytes(value: number): Uint8Array {
  return Uint8Array.of(
    (value >> 21) & 0x7f,
    (value >> 14) & 0x7f,
    (value >> 7) & 0x7f,
    value & 0x7f,
  );
}

function decodeBody(body: Uint8Array, encoding: number): string {
  if (encoding === 1) {
    if (body[0] === 0xfe && body[1] === 0xff) {
      const swapped = body.slice();
      for (let index = 0; index + 1 < swapped.length; index += 2) {
        [swapped[index], swapped[index + 1]] = [swapped[index + 1]!, swapped[index]!];
      }
      return utf16.decode(swapped);
    }
    return utf16.decode(body);
  }
  if (encoding === 2) {
    const swapped = body.slice();
    for (let index = 0; index + 1 < swapped.length; index += 2) {
      [swapped[index], swapped[index + 1]] = [swapped[index + 1]!, swapped[index]!];
    }
    return utf16.decode(swapped);
  }
  if (encoding === 3) return utf8.decode(body);
  return latin1.decode(body);
}

function encodeBody(value: string, encoding: number): Uint8Array {
  if (encoding !== 1) return encoder.encode(value);
  const body = new Uint8Array(2 + value.length * 2);
  body[0] = 0xff;
  body[1] = 0xfe;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    body[2 + index * 2] = code & 0xff;
    body[3 + index * 2] = code >> 8;
  }
  return body;
}

function findNull(bytes: Uint8Array, start: number, encoding: number): number {
  if (encoding === 1 || encoding === 2) {
    for (let index = start; index + 1 < bytes.length; index += 2) {
      if (bytes[index] === 0 && bytes[index + 1] === 0) return index;
    }
    return -1;
  }
  return bytes.indexOf(0, start);
}

function decodeTextFrame(data: Uint8Array): string {
  if (!data.length) return "";
  return cleanText(decodeBody(data.subarray(1), data[0] ?? 0));
}

function commentText(data: Uint8Array): string {
  if (data.length < 5) return "";
  const encoding = data[0] ?? 0;
  const body = data.subarray(4);
  const zero = findNull(body, 0, encoding);
  const width = encoding === 1 || encoding === 2 ? 2 : 1;
  return cleanText(decodeBody(zero < 0 ? body : body.subarray(zero + width), encoding));
}

function apicCover(data: Uint8Array): CoverImage | null {
  if (data.length < 4) return null;
  const mimeEnd = data.indexOf(0, 1);
  if (mimeEnd < 0 || mimeEnd + 2 >= data.length) return null;
  const mime = ascii(data, 1, mimeEnd - 1) || "image/jpeg";
  const descriptionStart = mimeEnd + 2;
  const encoding = data[0] ?? 0;
  const descriptionEnd = findNull(data, descriptionStart, encoding);
  const width = encoding === 1 || encoding === 2 ? 2 : 1;
  const imageStart = descriptionEnd < 0 ? descriptionStart : descriptionEnd + width;
  if (imageStart >= data.length) return null;
  return { mime, data: data.slice(imageStart) };
}

type Id3Frame = {
  id: string;
  data: Uint8Array;
  flags: number;
};

type Id3Tag = {
  version: 3 | 4;
  frames: Id3Frame[];
  end: number;
};

function parseId3(bytes: Uint8Array): Id3Tag | null {
  if (bytes.length < 10 || ascii(bytes, 0, 3) !== "ID3") return null;
  const rawVersion = bytes[3] ?? 0;
  const version: 3 | 4 = rawVersion === 4 ? 4 : 3;
  const flags = bytes[5] ?? 0;
  const end = Math.min(bytes.length, 10 + syncSafe(bytes, 6));
  if (rawVersion !== 3 && rawVersion !== 4) return { version, frames: [], end };

  let offset = 10;
  if (flags & 0x40 && offset + 4 <= end) {
    const extended = version === 4 ? syncSafe(bytes, offset) : uint32be(bytes, offset);
    offset += version === 4 ? extended : 4 + extended;
  }

  const frames: Id3Frame[] = [];
  while (offset + 10 <= end) {
    const id = ascii(bytes, offset, 4);
    if (!/^[A-Z0-9]{4}$/.test(id)) break;
    const size = version === 4 ? syncSafe(bytes, offset + 4) : uint32be(bytes, offset + 4);
    const next = offset + 10 + size;
    if (size < 0 || next > end) break;
    frames.push({
      id,
      data: bytes.slice(offset + 10, next),
      flags: ((bytes[offset + 8] ?? 0) << 8) | (bytes[offset + 9] ?? 0),
    });
    offset = next;
  }

  return { version, frames, end };
}

const TEXT_IDS: Record<string, TextField> = {
  TIT2: "title",
  TPE1: "artist",
  TALB: "album",
  TPE2: "albumArtist",
  TYER: "year",
  TDRC: "year",
  TCON: "genre",
  TCOP: "copyright",
  TRCK: "track",
  TCOM: "composer",
};

export function readMp3(bytes: Uint8Array): AudioTags {
  const tag = parseId3(bytes);
  if (!tag) return { ...EMPTY };
  const fields = { ...EMPTY };
  for (const frame of tag.frames) {
    if (frame.flags & 0x00c0) continue;
    const key = TEXT_IDS[frame.id];
    if (key) {
      const value = decodeTextFrame(frame.data);
      if (value) fields[key] = value;
      continue;
    }
    if (frame.id === "COMM") {
      fields.comment = commentText(frame.data) || fields.comment;
    } else if (frame.id === "APIC") {
      fields.cover = apicCover(frame.data) ?? fields.cover;
    }
  }
  return fields;
}

function buildFrame(id: string, data: Uint8Array, version: 3 | 4, flags = 0): Uint8Array {
  const header = new Uint8Array(10);
  for (let index = 0; index < 4; index += 1) header[index] = id.charCodeAt(index);
  header.set(version === 4 ? syncSafeBytes(data.length) : uint32beBytes(data.length), 4);
  header[8] = (flags >> 8) & 0xff;
  header[9] = flags & 0xff;
  return concat([header, data]);
}

function textFrame(value: string, version: 3 | 4): Uint8Array {
  const encoding = version === 4 ? 3 : 1;
  return concat([Uint8Array.of(encoding), encodeBody(value, encoding)]);
}

function commentFrame(value: string, version: 3 | 4): Uint8Array {
  const encoding = version === 4 ? 3 : 1;
  const terminator = encoding === 1 ? Uint8Array.of(0, 0) : Uint8Array.of(0);
  return concat([
    Uint8Array.of(encoding, 0x65, 0x6e, 0x67),
    terminator,
    encodeBody(value, encoding),
  ]);
}

function apicFrame(cover: CoverImage): Uint8Array {
  return concat([
    Uint8Array.of(0),
    encoder.encode(cover.mime),
    Uint8Array.of(0, 3, 0),
    cover.data,
  ]);
}

function buildId3(tag: Id3Tag, tags: AudioTags): Uint8Array {
  const version = tag.version;
  const known = new Set([...Object.keys(TEXT_IDS), "COMM", "APIC"]);
  const frames = tag.frames
    .filter((frame) => !known.has(frame.id))
    .map((frame) => buildFrame(frame.id, frame.data, version, frame.flags));

  const text = (id: string, value: string) => {
    if (value.trim()) frames.push(buildFrame(id, textFrame(value.trim(), version), version));
  };

  text("TIT2", tags.title);
  text("TPE1", tags.artist);
  text("TALB", tags.album);
  text("TPE2", tags.albumArtist);
  text(version === 4 ? "TDRC" : "TYER", tags.year);
  text("TCON", tags.genre);
  text("TCOP", tags.copyright);
  text("TRCK", tags.track);
  text("TCOM", tags.composer);
  if (tags.comment.trim()) {
    frames.push(buildFrame("COMM", commentFrame(tags.comment.trim(), version), version));
  }
  if (tags.cover) {
    frames.push(buildFrame("APIC", apicFrame(tags.cover), version));
  }

  const body = concat(frames);
  const header = new Uint8Array(10);
  header.set([0x49, 0x44, 0x33, version, 0, 0]);
  header.set(syncSafeBytes(body.length), 6);
  return concat([header, body]);
}

function stripId3v1(bytes: Uint8Array): Uint8Array {
  if (bytes.length >= 128 && ascii(bytes, bytes.length - 128, 3) === "TAG") {
    return bytes.subarray(0, bytes.length - 128);
  }
  return bytes;
}

export function writeMp3(bytes: Uint8Array, tags: AudioTags): Uint8Array {
  const tag = parseId3(bytes);
  const version: 3 | 4 = tag?.version ?? 3;
  const audio = stripId3v1(tag ? bytes.subarray(tag.end) : bytes);
  const output = buildId3(
    { version, frames: tag?.frames ?? [], end: tag?.end ?? 0 },
    tags,
  );
  return concat([output, audio]);
}
