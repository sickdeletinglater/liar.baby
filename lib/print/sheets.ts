import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { MM_TO_POINTS, paperById } from "./imposition";

const mm = (value: number) => value * MM_TO_POINTS;
const guide = rgb(0.72, 0.72, 0.76);
const ink = rgb(0.1, 0.1, 0.12);

export type LabelPreset = {
  id: string;
  label: string;
  width: number;
  height: number;
  columns: number;
  rows: number;
  marginX: number;
  marginY: number;
  gapX: number;
  gapY: number;
  paper: string;
};

export const LABEL_PRESETS: LabelPreset[] = [
  {
    id: "avery5160",
    label: "Avery 5160 · 3 × 10 labels",
    width: 66.7,
    height: 25.4,
    columns: 3,
    rows: 10,
    marginX: 4.8,
    marginY: 12.7,
    gapX: 3.2,
    gapY: 0,
    paper: "letter",
  },
  {
    id: "avery8163",
    label: "Avery 8163 · 2 × 5 labels",
    width: 101.6,
    height: 50.8,
    columns: 2,
    rows: 5,
    marginX: 4.8,
    marginY: 25.4,
    gapX: 3.2,
    gapY: 0,
    paper: "letter",
  },
  {
    id: "a4-70x37",
    label: "A4 · 3 × 7 of 70 × 37 mm",
    width: 70,
    height: 37,
    columns: 3,
    rows: 7,
    marginX: 0,
    marginY: 0,
    gapX: 0,
    gapY: 0,
    paper: "a4",
  },
  {
    id: "a4-63x38",
    label: "A4 · 3 × 7 of 63.5 × 38.1 mm",
    width: 63.5,
    height: 38.1,
    columns: 3,
    rows: 7,
    marginX: 4.6,
    marginY: 21.5,
    gapX: 2.5,
    gapY: 0,
    paper: "a4",
  },
];

export function labelPreset(id: string): LabelPreset {
  return LABEL_PRESETS.find((item) => item.id === id) ?? LABEL_PRESETS[0];
}

export type LabelOptions = {
  entries: string[];
  preset: LabelPreset;
  paperId: string;
  fontSize: number;
  guides: boolean;
};

export async function buildLabelSheet(options: LabelOptions): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const paper = paperById(options.paperId);
  const { preset } = options;
  const perPage = preset.columns * preset.rows;
  const padding = mm(2.5);
  const lineGap = options.fontSize * 1.3;

  for (let start = 0; start < options.entries.length; start += perPage) {
    const page = doc.addPage([mm(paper.widthMm), mm(paper.heightMm)]);
    const pageHeight = page.getHeight();
    const pageWidth = page.getWidth();

    for (let slot = 0; slot < perPage; slot += 1) {
      const entry = options.entries[start + slot];
      const row = Math.floor(slot / preset.columns);
      const column = slot % preset.columns;
      const left = mm(preset.marginX + column * (preset.width + preset.gapX));
      const top = mm(preset.marginY + row * (preset.height + preset.gapY));
      const boxWidth = mm(preset.width);
      const boxHeight = mm(preset.height);
      if (left + boxWidth > pageWidth || top + boxHeight > pageHeight) continue;

      if (options.guides) {
        page.drawRectangle({
          x: left,
          y: pageHeight - top - boxHeight,
          width: boxWidth,
          height: boxHeight,
          borderColor: guide,
          borderWidth: 0.4,
        });
      }

      if (!entry) continue;
      const lines = entry.split("\n").slice(0, 4);
      lines.forEach((line, index) => {
        const text = line.length > 42 ? `${line.slice(0, 41)}…` : line;
        page.drawText(text, {
          x: left + padding,
          y: pageHeight - top - padding - options.fontSize - index * lineGap,
          size: options.fontSize,
          font,
          color: ink,
        });
      });
    }
  }

  return doc.save();
}

export type PhotoSize = { id: string; label: string; width: number; height: number };

export const PHOTO_SIZES: PhotoSize[] = [
  { id: "uk-eu", label: "UK / EU · 35 × 45 mm", width: 35, height: 45 },
  { id: "us", label: "US / Canada · 2 × 2 in", width: 50.8, height: 50.8 },
  { id: "china", label: "China · 33 × 48 mm", width: 33, height: 48 },
];

export const PHOTO_SHEETS = [
  { id: "6x4", label: "6 × 4 in photo paper", width: 152.4, height: 101.6 },
  { id: "a4", label: "A4", width: 210, height: 297 },
];

export type PhotoOptions = {
  png: Uint8Array;
  size: PhotoSize;
  sheetId: string;
  cutMarks: boolean;
};

export async function buildPhotoSheet(options: PhotoOptions): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const image = await doc.embedPng(options.png);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const sheet = PHOTO_SHEETS.find((item) => item.id === options.sheetId) ?? PHOTO_SHEETS[0];
  const margin = mm(6);
  const gap = mm(4);
  const photoWidth = mm(options.size.width);
  const photoHeight = mm(options.size.height);
  const pageWidth = mm(sheet.width);
  const pageHeight = mm(sheet.height);
  const columns = Math.max(1, Math.floor((pageWidth - 2 * margin + gap) / (photoWidth + gap)));
  const rows = Math.max(1, Math.floor((pageHeight - 2 * margin + gap) / (photoHeight + gap)));
  const page = doc.addPage([pageWidth, pageHeight]);

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const x = margin + column * (photoWidth + gap);
      const y = pageHeight - margin - photoHeight - row * (photoHeight + gap);
      page.drawImage(image, { x, y, width: photoWidth, height: photoHeight });

      if (options.cutMarks) {
        const mark = mm(2);
        const offset = mm(1);
        const segments = [
          { start: { x: x - offset - mark, y }, end: { x: x - offset, y } },
          { start: { x, y: y - offset - mark }, end: { x, y: y - offset } },
          {
            start: { x: x + photoWidth + offset, y },
            end: { x: x + photoWidth + offset + mark, y },
          },
          {
            start: { x: x + photoWidth, y: y + photoHeight + offset },
            end: { x: x + photoWidth, y: y + photoHeight + offset + mark },
          },
        ];
        for (const line of segments) {
          page.drawLine({ ...line, thickness: 0.4, color: guide });
        }
      }
    }
  }

  page.drawText(options.size.label, {
    x: margin,
    y: mm(2.5),
    size: 7,
    font,
    color: guide,
  });

  return doc.save();
}

export type GridKind = "graph" | "dot" | "lined" | "isometric";

export type GridOptions = {
  kind: GridKind;
  paperId: string;
  spacing: number;
  margin: number;
  pages: number;
};

type Rect = { x: number; y: number; width: number; height: number };

function clipLine(
  rect: Rect,
  origin: [number, number],
  direction: [number, number],
): [[number, number], [number, number]] | null {
  let min = -Infinity;
  let max = Infinity;
  const bounds: [number, number, number, number][] = [
    [origin[0], direction[0], rect.x, rect.x + rect.width],
    [origin[1], direction[1], rect.y, rect.y + rect.height],
  ];

  for (const [start, delta, low, high] of bounds) {
    if (Math.abs(delta) < 1e-9) {
      if (start < low || start > high) return null;
      continue;
    }
    const first = (low - start) / delta;
    const second = (high - start) / delta;
    min = Math.max(min, Math.min(first, second));
    max = Math.min(max, Math.max(first, second));
  }

  if (min > max) return null;
  return [
    [origin[0] + direction[0] * min, origin[1] + direction[1] * min],
    [origin[0] + direction[0] * max, origin[1] + direction[1] * max],
  ];
}

export async function buildGridPaper(options: GridOptions): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const paper = paperById(options.paperId);
  const spacing = mm(Math.max(2, options.spacing));
  const margin = mm(Math.max(5, options.margin));
  const lineColour = rgb(0.78, 0.79, 0.83);

  for (let index = 0; index < Math.max(1, options.pages); index += 1) {
    const page = doc.addPage([mm(paper.widthMm), mm(paper.heightMm)]);
    const rect: Rect = {
      x: margin,
      y: margin,
      width: page.getWidth() - 2 * margin,
      height: page.getHeight() - 2 * margin,
    };

    if (options.kind === "dot") {
      const radius = 0.45;
      for (let x = rect.x; x <= rect.x + rect.width; x += spacing) {
        for (let y = rect.y; y <= rect.y + rect.height; y += spacing) {
          page.drawCircle({ x, y, size: radius, color: lineColour });
        }
      }
      continue;
    }

    if (options.kind === "lined") {
      for (let y = rect.y; y <= rect.y + rect.height; y += spacing) {
        page.drawLine({
          start: { x: rect.x, y },
          end: { x: rect.x + rect.width, y },
          thickness: 0.4,
          color: lineColour,
        });
      }
      continue;
    }

    if (options.kind === "graph") {
      for (let x = rect.x; x <= rect.x + rect.width; x += spacing) {
        page.drawLine({
          start: { x, y: rect.y },
          end: { x, y: rect.y + rect.height },
          thickness: 0.4,
          color: lineColour,
        });
      }
      for (let y = rect.y; y <= rect.y + rect.height; y += spacing) {
        page.drawLine({
          start: { x: rect.x, y },
          end: { x: rect.x + rect.width, y },
          thickness: 0.4,
          color: lineColour,
        });
      }
      continue;
    }

    const span = rect.height + rect.width;
    const run = Math.cos(Math.PI / 6);
    const rise = Math.sin(Math.PI / 6);

    for (const slope of [rise, -rise]) {
      for (let offset = -span * 0.6; offset <= rect.height; offset += spacing) {
        const segment = clipLine(rect, [rect.x, rect.y + offset], [run, slope]);
        if (!segment) continue;
        page.drawLine({
          start: { x: segment[0][0], y: segment[0][1] },
          end: { x: segment[1][0], y: segment[1][1] },
          thickness: 0.4,
          color: lineColour,
        });
      }
    }

    for (let offset = 0; offset <= rect.width; offset += spacing) {
      page.drawLine({
        start: { x: rect.x + offset, y: rect.y },
        end: { x: rect.x + offset, y: rect.y + rect.height },
        thickness: 0.4,
        color: lineColour,
      });
    }
  }

  return doc.save();
}

export async function buildRuler(paperId: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const paper = paperById(paperId);
  const page = doc.addPage([mm(paper.widthMm), mm(paper.heightMm)]);
  const startX = mm(20);
  const baseY = page.getHeight() - mm(50);
  const length = 150;

  page.drawLine({
    start: { x: startX, y: baseY },
    end: { x: startX + mm(length), y: baseY },
    thickness: 0.8,
    color: ink,
  });

  for (let value = 0; value <= length; value += 1) {
    const tall = value % 10 === 0 ? mm(5) : value % 5 === 0 ? mm(3) : mm(1.6);
    const x = startX + mm(value);
    page.drawLine({
      start: { x, y: baseY },
      end: { x, y: baseY + tall },
      thickness: value % 10 === 0 ? 0.7 : 0.4,
      color: ink,
    });
    if (value % 10 === 0) {
      page.drawText(String(value), {
        x: x - mm(1.2),
        y: baseY + mm(6),
        size: 8,
        font,
        color: ink,
      });
    }
  }

  page.drawText("mm", {
    x: startX + mm(length) + mm(3),
    y: baseY,
    size: 10,
    font,
    color: ink,
  });

  const square = mm(50);
  page.drawRectangle({
    x: startX,
    y: baseY - mm(70),
    width: square,
    height: square,
    borderColor: ink,
    borderWidth: 0.8,
  });
  page.drawText("50 mm", {
    x: startX,
    y: baseY - mm(70) - mm(6),
    size: 9,
    font,
    color: ink,
  });
  page.drawText("Print at 100 percent with page scaling off.", {
    x: startX,
    y: baseY - mm(95),
    size: 9,
    font,
    color: ink,
  });
  page.drawText("Measure the square with a ruler: it must be 50 mm on each side.", {
    x: startX,
    y: baseY - mm(101),
    size: 9,
    font,
    color: ink,
  });

  return doc.save();
}
