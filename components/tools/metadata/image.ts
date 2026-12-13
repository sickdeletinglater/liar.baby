import piexif from "piexifjs";
import { readPngText, writePngText } from "@/lib/image/png-text";
import { EMPTY, type Fields } from "./formats";

type PieExif = Parameters<typeof piexif.dump>[0];
type Ifd = Record<string | number, unknown>;

function readDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("This file could not be read."));
    reader.onerror = () => reject(reader.error ?? new Error("This file could not be read."));
    reader.readAsDataURL(file);
  });
}

function dataUrlToBlob(data: string, type: string): Blob {
  const base64 = data.slice(data.indexOf(",") + 1);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes as BlobPart], { type });
}

function blankExif(): PieExif {
  return {
    "0th": {},
    Exif: {},
    GPS: {},
    Interop: {},
    "1st": {},
    thumbnail: null,
  } as unknown as PieExif;
}

function ifdOf(exif: PieExif): Ifd {
  const current = exif["0th"];
  if (current) return current;
  const next: Ifd = {};
  exif["0th"] = next;
  return next;
}

function valueOf(ifd: Ifd, tag: number): string {
  const value = ifd[tag];
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

function putTag(ifd: Ifd, tag: number, value: string): void {
  const clean = value.trim();
  if (clean) ifd[tag] = clean;
  else delete ifd[tag];
}

async function readJpeg(file: File): Promise<Fields> {
  const dataUrl = await readDataUrl(file);
  let exif: PieExif;
  try {
    exif = piexif.load(dataUrl);
  } catch {
    return { ...EMPTY };
  }
  const ifd = ifdOf(exif);
  return {
    ...EMPTY,
    description: valueOf(ifd, 0x010e),
    author: valueOf(ifd, 0x013b),
    copyright: valueOf(ifd, 0x8298),
    software: valueOf(ifd, 0x0131),
    date: valueOf(ifd, 0x0132),
  };
}

function readPng(bytes: Uint8Array): Fields {
  const values = readPngText(bytes);
  return {
    ...EMPTY,
    description: values.Description ?? "",
    author: values.Author ?? "",
    copyright: values.Copyright ?? "",
    software: values.Software ?? "",
    date: values["Creation Time"] ?? "",
  };
}

async function applyJpeg(file: File, fields: Fields): Promise<Blob> {
  const dataUrl = await readDataUrl(file);
  let exif: PieExif;
  try {
    exif = piexif.load(dataUrl);
  } catch {
    exif = blankExif();
  }
  const ifd = ifdOf(exif);
  putTag(ifd, 0x010e, fields.description);
  putTag(ifd, 0x013b, fields.author);
  putTag(ifd, 0x8298, fields.copyright);
  putTag(ifd, 0x0131, fields.software);
  putTag(ifd, 0x0132, fields.date);
  return dataUrlToBlob(piexif.insert(piexif.dump(exif), dataUrl), "image/jpeg");
}

async function applyPng(file: File, fields: Fields): Promise<Blob> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const output = writePngText(bytes, {
    Description: fields.description,
    Author: fields.author,
    Copyright: fields.copyright,
    Software: fields.software,
    "Creation Time": fields.date,
  });
  return new Blob([output as BlobPart], { type: "image/png" });
}

export function readImage(kind: "jpeg" | "png", file: File, bytes: Uint8Array): Promise<Fields> {
  return kind === "jpeg" ? readJpeg(file) : Promise.resolve(readPng(bytes));
}

export function writeImage(kind: "jpeg" | "png", file: File, fields: Fields): Promise<Blob> {
  return kind === "jpeg" ? applyJpeg(file, fields) : applyPng(file, fields);
}
