export type Kind = "jpeg" | "png" | "mp3" | "flac" | "wav" | "pdf";

export type Fields = {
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
  description: string;
  author: string;
  software: string;
  date: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
};

export type Loaded = {
  file: File;
  kind: Kind;
};

export type CoverState = {
  data: Uint8Array;
  mime: string;
  name: string;
  url: string;
};

export const EMPTY: Fields = {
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
  description: "",
  author: "",
  software: "",
  date: "",
  subject: "",
  keywords: "",
  creator: "",
  producer: "",
};

export const FORMATS: Record<Kind, { label: string; extension: string; mime: string }> = {
  jpeg: { label: "JPG", extension: "jpg", mime: "image/jpeg" },
  png: { label: "PNG", extension: "png", mime: "image/png" },
  mp3: { label: "MP3", extension: "mp3", mime: "audio/mpeg" },
  flac: { label: "FLAC", extension: "flac", mime: "audio/flac" },
  wav: { label: "WAV", extension: "wav", mime: "audio/wav" },
  pdf: { label: "PDF", extension: "pdf", mime: "application/pdf" },
};

export function detectKind(file: File, bytes: Uint8Array): Kind | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return "jpeg";
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
    return "pdf";
  }
  if (bytes[0] === 0x66 && bytes[1] === 0x4c && bytes[2] === 0x61 && bytes[3] === 0x43) {
    return "flac";
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x41 &&
    bytes[10] === 0x56 &&
    bytes[11] === 0x45
  ) {
    return "wav";
  }
  if (
    (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) ||
    (bytes[0] === 0xff && ((bytes[1] ?? 0) & 0xe0) === 0xe0) ||
    file.type === "audio/mpeg" ||
    file.name.toLowerCase().endsWith(".mp3")
  ) {
    return "mp3";
  }
  return null;
}
