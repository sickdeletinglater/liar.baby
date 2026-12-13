import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { loadPdfJs } from "./core";

export type TextPage = { number: number; text: string };

export async function extractPdfText(
  file: File,
): Promise<{ pages: TextPage[]; chars: number }> {
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({ data });
  const pdf = await task.promise;
  const pages: TextPage[] = [];

  try {
    for (let number = 1; number <= pdf.numPages; number += 1) {
      const page = await pdf.getPage(number);
      const content = await page.getTextContent();
      let text = "";
      for (const item of content.items) {
        if (!("str" in item)) continue;
        text += item.str;
        text += item.hasEOL ? "\n" : " ";
      }
      pages.push({
        number,
        text: text
          .replace(/[ \t]+\n/g, "\n")
          .replace(/[ \t]{2,}/g, " ")
          .trim(),
      });
      page.cleanup();
    }
  } finally {
    await task.destroy();
  }

  return { pages, chars: pages.reduce((total, page) => total + page.text.length, 0) };
}

export type WatermarkStyle = {
  text: string;
  size: number;
  opacity: number;
  angle: number;
  tile: boolean;
  colour: "black" | "white" | "red";
};

const WATERMARK_COLOURS = {
  black: rgb(0, 0, 0),
  white: rgb(1, 1, 1),
  red: rgb(0.8, 0.1, 0.1),
};

export async function textWatermark(
  bytes: Uint8Array,
  style: WatermarkStyle,
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const colour = WATERMARK_COLOURS[style.colour];
  const rad = (style.angle * Math.PI) / 180;

  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const text = style.text || "DRAFT";
    const textWidth = font.widthOfTextAtSize(text, style.size);

    if (style.tile) {
      const stepX = textWidth + style.size * 2;
      const stepY = Math.max(style.size * 3, 24);
      for (let y = stepY / 2; y < height; y += stepY) {
        for (let x = -textWidth / 2; x < width + textWidth / 2; x += stepX) {
          page.drawText(text, {
            x,
            y,
            size: style.size,
            font,
            color: colour,
            opacity: style.opacity,
            rotate: degrees(style.angle),
          });
        }
      }
      continue;
    }

    page.drawText(text, {
      x: (width - textWidth * Math.cos(rad) + style.size * Math.sin(rad)) / 2,
      y: (height - textWidth * Math.sin(rad) - style.size * Math.cos(rad)) / 2,
      size: style.size,
      font,
      color: colour,
      opacity: style.opacity,
      rotate: degrees(style.angle),
    });
  }

  return doc.save();
}

export async function imageWatermark(
  bytes: Uint8Array,
  image: { bytes: Uint8Array; type: string },
  opacity: number,
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes);
  const embedded = image.type.includes("png")
    ? await doc.embedPng(image.bytes)
    : await doc.embedJpg(image.bytes);

  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const target = width * 0.3;
    const scale = target / embedded.width;
    const drawWidth = embedded.width * scale;
    const drawHeight = embedded.height * scale;
    page.drawImage(embedded, {
      x: (width - drawWidth) / 2,
      y: (height - drawHeight) / 2,
      width: drawWidth,
      height: drawHeight,
      opacity,
    });
  }

  return doc.save();
}

export async function scalePdf(
  bytes: Uint8Array,
  target: { width: number; height: number },
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes);

  for (const page of doc.getPages()) {
    const rotation = ((page.getRotation().angle % 360) + 360) % 360;
    const size = page.getSize();
    const turned = rotation % 180 !== 0;
    const visualWidth = turned ? size.height : size.width;
    const visualHeight = turned ? size.width : size.height;
    const boxWidth = turned ? target.height : target.width;
    const boxHeight = turned ? target.width : target.height;
    const scale = Math.min(boxWidth / visualWidth, boxHeight / visualHeight);

    page.scaleContent(scale, scale);
    page.translateContent(
      (boxWidth - size.width * scale) / 2,
      (boxHeight - size.height * scale) / 2,
    );
    page.setSize(boxWidth, boxHeight);
  }

  return doc.save();
}

export async function renderFirstPage(bytes: Uint8Array, maxWidth = 520): Promise<string> {
  const pdfjs = await loadPdfJs();
  const task = pdfjs.getDocument({ data: bytes.slice() });
  const pdf = await task.promise;
  try {
    const page = await pdf.getPage(1);
    const base = page.getViewport({ scale: 1 });
    const scale = Math.min(2, maxWidth / base.width);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not available in this browser.");
    await page.render({ canvas, viewport }).promise;
    return canvas.toDataURL("image/png");
  } finally {
    await task.destroy();
  }
}
