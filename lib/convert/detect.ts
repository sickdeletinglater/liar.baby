export type FileKind = "image" | "audio" | "video" | "pdf" | "text" | "other";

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
  ico: "image",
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
  caf: "audio",
  mp4: "video",
  m4v: "video",
  webm: "video",
  mov: "video",
  avi: "video",
  mkv: "video",
  pdf: "pdf",
  txt: "text",
  text: "text",
  md: "text",
  markdown: "text",
  html: "text",
  htm: "text",
  csv: "text",
  tsv: "text",
  json: "text",
  xml: "text",
  yaml: "text",
  yml: "text",
  log: "text",
  ini: "text",
  srt: "text",
  vtt: "text",
};

const ALIASES: Record<string, string> = {
  jpeg: "jpg",
  tif: "tiff",
  markdown: "md",
  htm: "html",
  yaml: "yml",
};

export const KIND_LABEL: Record<FileKind, string> = {
  image: "image",
  audio: "audio",
  video: "video",
  pdf: "PDF",
  text: "text",
  other: "other file",
};

export function sourceExtension(file: File): string {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return ALIASES[ext] ?? ext;
}

export function detectKind(file: File): FileKind {
  const type = (file.type || "").toLowerCase();
  if (type === "application/pdf") return "pdf";
  if (type.startsWith("image/")) return "image";
  if (type.startsWith("audio/")) return "audio";
  if (type.startsWith("video/")) return "video";
  if (
    type.startsWith("text/") ||
    type === "application/json" ||
    type === "application/xml" ||
    type === "application/x-yaml"
  ) {
    return "text";
  }

  return BY_EXTENSION[sourceExtension(file)] ?? "other";
}

export function targetsFor(kind: FileKind, canAvif: boolean, source: string): Target[] {
  const list: Target[] = [];

  if (kind === "image") {
    list.push(
      { id: "png", label: "PNG", ext: "png", mime: "image/png", note: "Lossless, keeps transparency" },
      { id: "jpeg", label: "JPG", ext: "jpg", mime: "image/jpeg", note: "Small photos, no transparency" },
      { id: "webp", label: "WebP", ext: "webp", mime: "image/webp", note: "Small files, wide support" },
    );
    if (canAvif) {
      list.push({ id: "avif", label: "AVIF", ext: "avif", mime: "image/avif", note: "Smallest files, newer browsers" });
    }
  }

  if (kind === "audio") {
    list.push(
      { id: "mp3", label: "MP3", ext: "mp3", mime: "audio/mpeg", note: "Small, plays everywhere" },
      { id: "wav", label: "WAV", ext: "wav", mime: "audio/wav", note: "Lossless, big files" },
    );
  }

  if (kind === "video") {
    list.push({ id: "gif", label: "GIF", ext: "gif", mime: "image/gif", note: "Silent loop, no player needed" });
  }

  if (kind === "pdf") {
    list.push(
      { id: "png", label: "PNG pages", ext: "png", mime: "image/png", note: "Sharp pages, one file per page" },
      { id: "jpeg", label: "JPG pages", ext: "jpg", mime: "image/jpeg", note: "Smaller pages, one file per page" },
    );
  }

  if (kind === "text") {
    list.push(
      { id: "txt", label: "TXT", ext: "txt", mime: "text/plain", note: "Plain text, tags removed" },
      { id: "md", label: "MD", ext: "md", mime: "text/markdown", note: "Markdown text file" },
      { id: "html", label: "HTML", ext: "html", mime: "text/html", note: "Web page with the text inside" },
    );
  }

  return list.filter((target) => target.ext !== source);
}
