import { PDFDocument, degrees, rgb } from "pdf-lib";
import { baseName } from "@/lib/utils";

export const MM_TO_POINTS = 72 / 25.4;

export type PrintOrientation = "portrait" | "landscape";
export type ImpositionMode = "booklet" | "grid";

export type PrintPaper = {
  id: string;
  label: string;
  widthMm: number;
  heightMm: number;
};

export const PRINT_PAPERS: PrintPaper[] = [
  { id: "a4", label: "A4 (210 × 297 mm)", widthMm: 210, heightMm: 297 },
  { id: "a3", label: "A3 (297 × 420 mm)", widthMm: 297, heightMm: 420 },
  { id: "sra3", label: "SRA3 (320 × 450 mm)", widthMm: 320, heightMm: 450 },
  { id: "letter", label: "Letter (8.5 × 11 in)", widthMm: 215.9, heightMm: 279.4 },
  { id: "legal", label: "Legal (8.5 × 14 in)", widthMm: 215.9, heightMm: 355.6 },
  { id: "tabloid", label: "Tabloid (11 × 17 in)", widthMm: 279.4, heightMm: 431.8 },
  { id: "12x18", label: "12 × 18 in", widthMm: 304.8, heightMm: 457.2 },
];

export type PrintOptions = {
  mode: ImpositionMode;
  paperId: string;
  orientation: PrintOrientation;
  pagesPerSheet: number;
  marginMm: number;
  gutterMm: number;
  cropMarks: boolean;
  duplex: boolean;
};

export type SheetPlan = {
  front: number[];
  back: number[];
};

export type ImpositionSummary = {
  sheets: number;
  pages: number;
  blanks: number;
};

export type ImpositionOutput = ImpositionSummary & {
  blob: Blob;
  name: string;
};

export type PlacementView = {
  page: number;
  row: number;
  col: number;
};

export function paperById(id: string): PrintPaper {
  return PRINT_PAPERS.find((paper) => paper.id === id) ?? PRINT_PAPERS[0];
}

export function sheetSizeMm(
  paper: PrintPaper,
  orientation: PrintOrientation,
): { width: number; height: number } {
  const width = orientation === "landscape" ? Math.max(paper.widthMm, paper.heightMm) : Math.min(paper.widthMm, paper.heightMm);
  const height = orientation === "landscape" ? Math.min(paper.widthMm, paper.heightMm) : Math.max(paper.widthMm, paper.heightMm);
  return { width, height };
}

export function planBooklet(pageCount: number): SheetPlan[] {
  const padded = Math.max(4, Math.ceil(pageCount / 4) * 4);
  const plans: SheetPlan[] = [];
  for (let index = 0; index < padded / 4; index += 1) {
    plans.push({
      front: [padded - 2 * index, 1 + 2 * index],
      back: [2 + 2 * index, padded - 1 - 2 * index],
    });
  }
  return plans;
}

export function planGrid(
  pageCount: number,
  pagesPerSheet: number,
  duplex: boolean,
): SheetPlan[] {
  const perSheet = Math.max(1, Math.round(pagesPerSheet));
  const plans: SheetPlan[] = [];
  for (let start = 0; start < pageCount; start += perSheet * (duplex ? 2 : 1)) {
    const front = Array.from({ length: perSheet }, (_, index) => start + index + 1);
    const back = duplex
      ? Array.from({ length: perSheet }, (_, index) => start + perSheet + index + 1)
      : [];
    plans.push({
      front: front.map((page) => (page <= pageCount ? page : 0)),
      back: back.map((page) => (page <= pageCount ? page : 0)),
    });
  }
  return plans;
}

export function gridForPages(pagesPerSheet: number): { cols: number; rows: number } {
  if (pagesPerSheet >= 9) return { cols: 3, rows: 3 };
  if (pagesPerSheet >= 8) return { cols: 2, rows: 4 };
  if (pagesPerSheet >= 6) return { cols: 2, rows: 3 };
  if (pagesPerSheet >= 4) return { cols: 2, rows: 2 };
  return { cols: 2, rows: 1 };
}

export function layoutSheet(
  pages: number[],
  cols: number,
  rows: number,
): PlacementView[] {
  return pages.map((page, index) => ({
    page,
    row: Math.floor(index / cols),
    col: index % cols,
  }));
}

function drawPageAt(
  page: ReturnType<PDFDocument["addPage"]>,
  embedded: Awaited<ReturnType<PDFDocument["embedPages"]>>[number],
  xMm: number,
  yMm: number,
  widthMm: number,
  heightMm: number,
  rotation = 0,
): void {
  const x = xMm * MM_TO_POINTS;
  const y = yMm * MM_TO_POINTS;
  const width = widthMm * MM_TO_POINTS;
  const height = heightMm * MM_TO_POINTS;
  page.drawPage(embedded, {
    x: rotation === 180 ? x + width : x,
    y: rotation === 180 ? y + height : y,
    width,
    height,
    rotate: degrees(rotation),
  });
}

function cropMarks(
  page: ReturnType<PDFDocument["addPage"]>,
  xMm: number,
  yMm: number,
  widthMm: number,
  heightMm: number,
): void {
  const x = xMm * MM_TO_POINTS;
  const y = yMm * MM_TO_POINTS;
  const width = widthMm * MM_TO_POINTS;
  const height = heightMm * MM_TO_POINTS;
  const gap = 3 * MM_TO_POINTS;
  const mark = 4 * MM_TO_POINTS;
  const color = rgb(0.55, 0.55, 0.55);

  const lines: [number, number, number, number][] = [
    [x - gap - mark, y, x - gap, y],
    [x, y - gap - mark, x, y - gap],
    [x + width + gap, y, x + width + gap + mark, y],
    [x + width, y - gap - mark, x + width, y - gap],
    [x - gap - mark, y + height, x - gap, y + height],
    [x, y + height + gap, x, y + height + gap + mark],
    [x + width + gap, y + height, x + width + gap + mark, y + height],
    [x + width, y + height + gap, x + width, y + height + gap + mark],
  ];

  for (const [x1, y1, x2, y2] of lines) {
    page.drawLine({
      start: { x: x1, y: y1 },
      end: { x: x2, y: y2 },
      thickness: 0.4,
      color,
    });
  }
}

export async function readPdfPageCount(file: File): Promise<number> {
  const document = await PDFDocument.load(await file.arrayBuffer());
  return document.getPageCount();
}

export async function imposePdf(
  file: File,
  options: PrintOptions,
): Promise<ImpositionOutput> {
  const source = await PDFDocument.load(await file.arrayBuffer());
  const pages = source.getPageCount();
  const plans =
    options.mode === "booklet"
      ? planBooklet(pages)
      : planGrid(pages, options.pagesPerSheet, options.duplex);
  const paper = paperById(options.paperId);
  const size = sheetSizeMm(paper, options.orientation);
  const perSheet =
    options.mode === "booklet" ? 2 : Math.max(1, Math.round(options.pagesPerSheet));
  const grid = gridForPages(perSheet);
  const innerWidth = size.width - options.marginMm * 2 - options.gutterMm * (grid.cols - 1);
  const innerHeight = size.height - options.marginMm * 2 - options.gutterMm * (grid.rows - 1);
  const cellWidth = innerWidth / grid.cols;
  const cellHeight = innerHeight / grid.rows;

  const output = await PDFDocument.create();
  const embedded = await output.embedPages(source.getPages());
  const sheetWidth = size.width * MM_TO_POINTS;
  const sheetHeight = size.height * MM_TO_POINTS;
  let blankCount = 0;

  for (const plan of plans) {
    const sides: { pages: number[] }[] =
      options.mode === "booklet" || options.duplex
        ? [{ pages: plan.front }, { pages: plan.back }]
        : [{ pages: plan.front }];

    for (const side of sides) {
      const sheet = output.addPage([sheetWidth, sheetHeight]);
      const placements = layoutSheet(side.pages, grid.cols, grid.rows);

      for (const placement of placements) {
        if (placement.page === 0) {
          blankCount += 1;
          continue;
        }
        const sourcePage = embedded[placement.page - 1];
        if (!sourcePage) continue;
        const x = options.marginMm + placement.col * (cellWidth + options.gutterMm);
        const y =
          options.marginMm +
          (grid.rows - 1 - placement.row) * (cellHeight + options.gutterMm);
        if (options.cropMarks) cropMarks(sheet, x, y, cellWidth, cellHeight);
        drawPageAt(sheet, sourcePage, x, y, cellWidth, cellHeight);
      }
    }
  }

  const bytes = await output.save();
  const currentName = baseName(file.name);
  return {
    sheets: plans.length,
    pages,
    blanks: blankCount,
    blob: new Blob([bytes.slice().buffer], { type: "application/pdf" }),
    name: `${currentName}-imposed.pdf`,
  };
}
