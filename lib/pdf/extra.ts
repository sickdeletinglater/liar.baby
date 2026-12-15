import { PDFDocument } from "pdf-lib";
import { loadPdfJs } from "./core";

export type Box = { x: number; y: number; width: number; height: number };

export type RenderedPage = {
  number: number;
  url: string;
  pointWidth: number;
  pointHeight: number;
};

export type SignPosition = {
  x: "left" | "center" | "right";
  y: "top" | "middle" | "bottom";
};

export function isPasswordError(cause: unknown): boolean {
  const name = cause instanceof Error ? cause.name : "";
  const message = cause instanceof Error ? cause.message : String(cause);
  return /password/i.test(name) || /password/i.test(message);
}

function dataUrlBytes(url: string): Uint8Array {
  const comma = url.indexOf(",");
  if (comma < 0) throw new Error("The page image could not be read.");
  const base64 = url.slice(comma + 1);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

export async function renderPages(
  bytes: Uint8Array,
  options: {
    scale?: number;
    password?: string;
    paint?: (number: number, context: CanvasRenderingContext2D) => void;
    onProgress?: (done: number, total: number) => void;
    quality?: number;
    maxPages?: number;
  } = {},
): Promise<{ pages: RenderedPage[]; total: number }> {
  const pdfjs = await loadPdfJs();
  const task = pdfjs.getDocument({ data: bytes.slice(), password: options.password });
  const pdf = await task.promise;
  const scale = options.scale ?? 2;
  const limit = Math.min(pdf.numPages, options.maxPages ?? pdf.numPages);

  try {
    const pages: RenderedPage[] = [];
    for (let number = 1; number <= limit; number += 1) {
      const page = await pdf.getPage(number);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is not available in this browser.");
      await page.render({ canvas, viewport }).promise;
      options.paint?.(number, context);
      pages.push({
        number,
        url: canvas.toDataURL("image/jpeg", options.quality ?? 0.88),
        pointWidth: base.width,
        pointHeight: base.height,
      });
      page.cleanup();
      options.onProgress?.(number, limit);
    }
    return { pages, total: pdf.numPages };
  } finally {
    await task.destroy().catch(() => undefined);
  }
}

export async function renderPagePreview(
  bytes: Uint8Array,
  pageNumber = 1,
  maxWidth = 620,
  password?: string,
): Promise<{ url: string; width: number; height: number }> {
  const pdfjs = await loadPdfJs();
  const task = pdfjs.getDocument({ data: bytes.slice(), password });
  const pdf = await task.promise;
  try {
    const page = await pdf.getPage(Math.min(Math.max(1, pageNumber), pdf.numPages));
    const base = page.getViewport({ scale: 1 });
    const scale = Math.min(2, maxWidth / base.width);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not available in this browser.");
    await page.render({ canvas, viewport }).promise;
    return { url: canvas.toDataURL("image/png"), width: base.width, height: base.height };
  } finally {
    await task.destroy().catch(() => undefined);
  }
}

export async function buildPdfFromImages(pages: RenderedPage[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (const page of pages) {
    const image = await doc.embedJpg(dataUrlBytes(page.url));
    const output = doc.addPage([page.pointWidth, page.pointHeight]);
    output.drawImage(image, {
      x: 0,
      y: 0,
      width: page.pointWidth,
      height: page.pointHeight,
    });
  }
  return doc.save({ useObjectStreams: true });
}

export async function signPdf(
  bytes: Uint8Array,
  signature: { bytes: Uint8Array; type: "png" | "jpg" },
  options: {
    page: number | "all";
    position: SignPosition;
    widthRatio: number;
    marginRatio: number;
  },
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const image =
    signature.type === "png"
      ? await doc.embedPng(signature.bytes)
      : await doc.embedJpg(signature.bytes);
  const pages = doc.getPages();
  if (!pages.length) throw new Error("This PDF has no pages.");
  const target =
    options.page === "all"
      ? pages
      : [pages[Math.min(pages.length, Math.max(1, options.page)) - 1]];

  for (const page of target) {
    const { width, height } = page.getSize();
    const margin = options.marginRatio * width;
    const drawWidth = Math.max(8, options.widthRatio * width);
    const drawHeight = drawWidth * (image.height / image.width);
    const x =
      options.position.x === "center"
        ? (width - drawWidth) / 2
        : options.position.x === "right"
          ? width - margin - drawWidth
          : margin;
    const y =
      options.position.y === "middle"
        ? (height - drawHeight) / 2
        : options.position.y === "top"
          ? height - margin - drawHeight
          : margin;
    page.drawImage(image, { x, y, width: drawWidth, height: drawHeight });
  }

  return doc.save({ useObjectStreams: true });
}

export async function unlockPdf(
  bytes: Uint8Array,
  password: string,
  onProgress?: (done: number, total: number) => void,
): Promise<Uint8Array> {
  const { pages } = await renderPages(bytes, {
    scale: 2,
    password: password || undefined,
    onProgress,
  });
  return buildPdfFromImages(pages);
}

export async function redactPdf(
  bytes: Uint8Array,
  boxes: Record<number, Box[]>,
  onProgress?: (done: number, total: number) => void,
): Promise<Uint8Array> {
  const { pages } = await renderPages(bytes, {
    scale: 2,
    quality: 0.9,
    onProgress,
    paint: (number, context) => {
      const list = boxes[number] ?? [];
      if (!list.length) return;
      const { width, height } = context.canvas;
      context.fillStyle = "#000000";
      for (const box of list) {
        context.fillRect(
          Math.round(box.x * width),
          Math.round(box.y * height),
          Math.max(1, Math.round(box.width * width)),
          Math.max(1, Math.round(box.height * height)),
        );
      }
    },
  });
  return buildPdfFromImages(pages);
}
