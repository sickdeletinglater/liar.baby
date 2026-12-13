import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { baseName } from "@/lib/utils";

export const MM_TO_POINTS = 72 / 25.4;

export const PAPER_SIZES = {
  a3: { label: "A3", width: 841.89, height: 1190.55 },
  a4: { label: "A4", width: 595.28, height: 841.89 },
  a5: { label: "A5", width: 419.53, height: 595.28 },
  letter: { label: "Letter", width: 612, height: 792 },
  legal: { label: "Legal", width: 612, height: 1008 },
  tabloid: { label: "Tabloid", width: 792, height: 1224 },
} as const;

export type PaperId = keyof typeof PAPER_SIZES;

export type PageInfo = {
  width: number;
  height: number;
  rotation: number;
  displayWidth: number;
  displayHeight: number;
  paper: string;
};

export type NumberFormat = "n" | "n-of-N" | "page-n-of-N";
export type NumberPosition =
  | "bottom-center"
  | "bottom-right"
  | "bottom-left"
  | "top-center"
  | "top-right"
  | "top-left";

export function mmToPoints(value: number): number {
  return value * MM_TO_POINTS;
}

export function pointsToMm(value: number): number {
  return value / MM_TO_POINTS;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function pdfBlob(bytes: Uint8Array): Blob {
  const copy = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
  return new Blob([copy], { type: "application/pdf" });
}

export async function loadPdf(file: File): Promise<PDFDocument> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  return PDFDocument.load(bytes, { updateMetadata: false });
}

export async function savePdf(doc: PDFDocument): Promise<Blob> {
  return pdfBlob(await doc.save({ useObjectStreams: true }));
}

export async function downloadPdf(doc: PDFDocument, name: string): Promise<void> {
  const blob = await savePdf(doc);
  const { downloadBlob } = await import("@/lib/utils");
  downloadBlob(blob, name.endsWith(".pdf") ? name : `${name}.pdf`);
}

export function displaySize(width: number, height: number, rotation: number) {
  return rotation % 180 === 0
    ? { width, height }
    : { width: height, height: width };
}

export function detectPaper(width: number, height: number): string {
  const long = Math.max(width, height);
  const short = Math.min(width, height);
  for (const paper of Object.values(PAPER_SIZES)) {
    const paperLong = Math.max(paper.width, paper.height);
    const paperShort = Math.min(paper.width, paper.height);
    if (Math.abs(long - paperLong) < 3 && Math.abs(short - paperShort) < 3) {
      return paper.label;
    }
  }
  return `${Math.round(pointsToMm(short))}×${Math.round(pointsToMm(long))} mm`;
}

export function pageInfos(doc: PDFDocument): PageInfo[] {
  return doc.getPages().map((page) => {
    const { width, height } = page.getSize();
    const rotation = page.getRotation().angle;
    const shown = displaySize(width, height, rotation);
    return {
      width,
      height,
      rotation,
      displayWidth: shown.width,
      displayHeight: shown.height,
      paper: detectPaper(shown.width, shown.height),
    };
  });
}

export function numberText(
  index: number,
  total: number,
  start: number,
  format: NumberFormat,
): string {
  const n = start + index;
  const last = start + total - 1;
  if (format === "n") return String(n);
  if (format === "n-of-N") return `${n} / ${last}`;
  return `Page ${n} of ${last}`;
}

export async function addPageNumbers(
  doc: PDFDocument,
  options: {
    start: number;
    format: NumberFormat;
    position: NumberPosition;
    size: number;
    margin: number;
    white: boolean;
  },
): Promise<void> {
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  pages.forEach((page, index) => {
    const { width, height } = page.getSize();
    const text = numberText(index, pages.length, options.start, options.format);
    const textWidth = font.widthOfTextAtSize(text, options.size);
    const left = options.margin;
    const right = width - options.margin - textWidth;
    const center = (width - textWidth) / 2;
    const x =
      options.position.endsWith("left")
        ? left
        : options.position.endsWith("right")
          ? right
          : center;
    const y = options.position.startsWith("top")
      ? height - options.margin - options.size
      : options.margin;
    page.drawText(text, {
      x,
      y,
      size: options.size,
      font,
      color: options.white ? rgb(1, 1, 1) : rgb(0, 0, 0),
    });
  });
}

export function cropPage(
  page: ReturnType<PDFDocument["getPage"]>,
  insets: { left: number; top: number; right: number; bottom: number },
): void {
  const box = page.getCropBox();
  const width = box.width - insets.left - insets.right;
  const height = box.height - insets.top - insets.bottom;
  if (width <= 1 || height <= 1) {
    throw new Error("The crop leaves no page area.");
  }
  page.setCropBox(box.x + insets.left, box.y + insets.bottom, width, height);
}

export function cropPageToPaper(
  page: ReturnType<PDFDocument["getPage"]>,
  paper: PaperId,
): void {
  const box = page.getCropBox();
  const target = PAPER_SIZES[paper];
  const turned = page.getRotation().angle % 180 !== 0;
  const width = Math.min(turned ? target.height : target.width, box.width);
  const height = Math.min(turned ? target.width : target.height, box.height);
  page.setCropBox(
    box.x + (box.width - width) / 2,
    box.y + (box.height - height) / 2,
    width,
    height,
  );
}

export function rotatePage(
  page: ReturnType<PDFDocument["getPage"]>,
  delta: number,
): void {
  const current = page.getRotation().angle;
  page.setRotation(degrees(((current + delta) % 360 + 360) % 360));
}

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

export async function loadPdfJs(): Promise<typeof import("pdfjs-dist")> {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((pdfjs) => {
      if (!pdfjs.GlobalWorkerOptions.workerSrc) {
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.min.mjs",
          import.meta.url,
        ).toString();
      }
      return pdfjs;
    });
  }
  return pdfjsPromise;
}

export async function rasterCompress(
  bytes: Uint8Array,
  options: {
    scale: number;
    quality: number;
    grayscale: boolean;
    onProgress: (done: number, total: number) => void;
  },
): Promise<{ bytes: Uint8Array; pages: number }> {
  const pdfjs = await loadPdfJs();
  const task = pdfjs.getDocument({ data: bytes.slice() });
  const pdf = await task.promise;
  try {
    const out = await PDFDocument.create();
    for (let index = 1; index <= pdf.numPages; index += 1) {
      const page = await pdf.getPage(index);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: options.scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.ceil(viewport.width));
      canvas.height = Math.max(1, Math.ceil(viewport.height));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is not available in this browser.");
      if (options.grayscale) context.filter = "grayscale(1)";
      await page.render({ canvas, viewport }).promise;
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", options.quality),
      );
      if (!blob) throw new Error("The page could not be encoded as JPEG.");
      const image = await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));
      const output = out.addPage([base.width, base.height]);
      output.drawImage(image, {
        x: 0,
        y: 0,
        width: base.width,
        height: base.height,
      });
      options.onProgress(index, pdf.numPages);
    }
    return { bytes: await out.save({ useObjectStreams: true }), pages: pdf.numPages };
  } finally {
    await task.destroy();
  }
}

export async function resavePdf(bytes: Uint8Array): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  return doc.save({ useObjectStreams: true, addDefaultPage: false });
}

export function pdfFilename(name: string, suffix: string): string {
  return `${baseName(name) || "document"}-${suffix}.pdf`;
}
