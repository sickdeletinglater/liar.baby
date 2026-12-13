/** Read a file's kind from its MIME type, then from its extension as a fallback. */

export type FileKind = "image" | "audio" | "video" | "pdf" | "other";

export type Target = {
  id: string;
  label: string;
  ext: string;
  mime?: string;
  note: string;
};

const BY_EXTENSION: Record<string, FileKind> = {
  png: "image",
  jpg: "image",
  jpeg: "image",
  webp: "image",
  gif: "image",
  avif: "image",
  bmp: "image",
  tif: "image",
  tiff: "image",
  heic: "image",
  svg: "image",
  mp3: "audio",
  wav: "audio",
  ogg: "audio",
  oga: "audio",
  m4a: "audio",
  aac: "audio",
  flac: "audio",
  opus: "audio",
  aiff: "audio",
  mp4: "video",
  m4v: "video",
  webm: "video",
  mov: "video",
  avi: "video",
  mkv: "video",
  pdf: "pdf",
};

export const KIND_LABEL: Record<FileKind, string> = {
  image: "image",
  audio: "audio",
  video: "video",
  pdf: "PDF",
  other: "other file",
};

export function detectKind(file: File): FileKind {
  const type = (file.type || "").toLowerCase();
  if (type === "application/pdf") return "pdf";
  if (type.startsWith("image/")) return "image";
  if (type.startsWith("audio/")) return "audio";
  if (type.startsWith("video/")) return "video";

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return BY_EXTENSION[extension] ?? "other";
}

/** The formats a kind can become in this browser. */
export function targetsFor(kind: FileKind, canAvif: boolean): Target[] {
  if (kind === "image") {
    const list: Target[] = [
      { id: "png", label: "PNG", ext: "png", mime: "image/png", note: "Lossless, keeps transparency" },
      { id: "jpeg", label: "JPG", ext: "jpg", mime: "image/jpeg", note: "Small photos, no transparency" },
      { id: "webp", label: "WebP", ext: "webp", mime: "image/webp", note: "Small files, wide support" },
    ];
    if (canAvif) {
      list.push({ id: "avif", label: "AVIF", ext: "avif", mime: "image/avif", note: "Smallest files, newer browsers" });
    }
    return list;
  }

  if (kind === "audio") {
    return [
      { id: "mp3", label: "MP3", ext: "mp3", mime: "audio/mpeg", note: "Small, plays everywhere" },
      { id: "wav", label: "WAV", ext: "wav", mime: "audio/wav", note: "Lossless, big files" },
    ];
  }

  if (kind === "video") {
    return [{ id: "gif", label: "GIF", ext: "gif", note: "Silent loop, no player needed" }];
  }

  if (kind === "pdf") {
    return [
      { id: "png", label: "PNG pages", ext: "png", mime: "image/png", note: "Sharp pages, one file per page" },
      { id: "jpeg", label: "JPG pages", ext: "jpg", mime: "image/jpeg", note: "Smaller pages, one file per page" },
    ];
  }

  return [];
}
