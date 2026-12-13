import { PDFDocument, degrees, rgb } from "pdf-lib";
import {
  MM_TO_POINTS,
  paperById,
  sheetSizeMm,
  type PrintPaper,
} from "@/lib/print/imposition";
import { baseName } from "@/lib/utils";

export type ZineFold = "mini-8" | "accordion";

export type ZineSettings = {
  fold: ZineFold;
  paperId: string;
  panels: number;
  doubleSided: boolean;
  split: boolean;
  guides: boolean;
};

export type ZinePlacement = {
  page: number;
  row: number;
  col: number;
  rotation: number;
};

export type ZineSide = {
  name: "Front" | "Back";
  placements: ZinePlacement[];
};

export type ZinePlan = {
  cols: number;
  rows: number;
  pageCount: number;
  sides: ZineSide[];
  instructions: string[];
};

export type ZineOutput = {
  blob: Blob;
  name: string;
  sheets: number;
  pages: number;
};

export const ZINE_FOLDS: { id: ZineFold; name: string; note: string }[] = [
  {
    id: "mini-8",
    name: "8-page mini-zine",
    note: "One sheet, three folds and one cut.",
  },
  {
    id: "accordion",
    name: "Accordion",
    note: "A zig-zag strip, with optional two-sided back.",
  },
];

export function planZine(settings: ZineSettings): ZinePlan {
  if (settings.fold === "mini-8") {
    const placements: ZinePlacement[] = [
      { page: 5, row: 0, col: 0, rotation: 180 },
      { page: 4, row: 0, col: 1, rotation: 180 },
      { page: 3, row: 0, col: 2, rotation: 180 },
      { page: 2, row: 0, col: 3, rotation: 180 },
      { page: 6, row: 1, col: 0, rotation: 0 },
      { page: 7, row: 1, col: 1, rotation: 0 },
      { page: 8, row: 1, col: 2, rotation: 0 },
      { page: 1, row: 1, col: 3, rotation: 0 },
    ];
    return {
      cols: 4,
      rows: 2,
      pageCount: 8,
      sides: [{ name: "Front", placements }],
      instructions: [
        "Print the page on one side, landscape.",
        "Fold the sheet in half lengthwise, then in half widthwise.",
        "Unfold and cut the centre slit on the middle two columns.",
        "Fold lengthwise again and push the ends together.",
      ],
    };
  }

  const panels = Math.max(2, Math.round(settings.panels));
  const rows = settings.split ? 2 : 1;
  const build = (side: "Front" | "Back"): ZineSide => {
    const placements: ZinePlacement[] = [];
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < panels; col += 1) {
        placements.push({
          page:
            side === "Front"
              ? col + 1
              : panels + col + 1,
          row,
          col,
          rotation: 0,
        });
      }
    }
    return { name: side, placements };
  };

  return {
    cols: panels,
    rows,
    pageCount: settings.doubleSided ? panels * 2 : panels,
    sides: settings.doubleSided ? [build("Front"), build("Back")] : [build("Front")],
    instructions: [
      settings.doubleSided
        ? "Print both pages double-sided and flip on the short edge."
        : "Print the page on one side, landscape.",
      settings.split
        ? "Cut the sheet in half along the centre line."
        : "Do not cut the sheet.",
      `Fold into ${panels} equal panels with an alternating zig-zag fold.`,
      "Crease each fold firmly.",
    ],
  };
}

function drawPageAt(
  page: ReturnType<PDFDocument["addPage"]>,
  embedded: Awaited<ReturnType<PDFDocument["embedPages"]>>[number],
  xMm: number,
  yMm: number,
  widthMm: number,
  heightMm: number,
  rotation: number,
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

function drawGuides(
  page: ReturnType<PDFDocument["addPage"]>,
  plan: ZinePlan,
  sheetWidth: number,
  sheetHeight: number,
): void {
  const color = rgb(0.58, 0.58, 0.58);
  const cut = rgb(0.78, 0.2, 0.2);
  for (let index = 1; index < plan.cols; index += 1) {
    const x = (sheetWidth * index) / plan.cols;
    page.drawLine({
      start: { x, y: 0 },
      end: { x, y: sheetHeight },
      thickness: 0.4,
      color,
      dashArray: [4, 4],
    });
  }
  if (plan.rows > 1) {
    page.drawLine({
      start: { x: 0, y: sheetHeight / 2 },
      end: { x: sheetWidth, y: sheetHeight / 2 },
      thickness: 0.4,
      color,
      dashArray: [4, 4],
    });
  }
  if (plan.cols === 4 && plan.rows === 2) {
    page.drawLine({
      start: { x: sheetWidth / 4, y: sheetHeight / 2 },
      end: { x: (sheetWidth * 3) / 4, y: sheetHeight / 2 },
      thickness: 0.7,
      color: cut,
      dashArray: [5, 4],
    });
  }
}

export async function imposeZine(
  file: File,
  settings: ZineSettings,
): Promise<ZineOutput> {
  const source = await PDFDocument.load(await file.arrayBuffer());
  const plan = planZine(settings);
  const paper: PrintPaper = paperById(settings.paperId);
  const size = sheetSizeMm(paper, "landscape");
  const margin = 8;
  const cellWidth = (size.width - margin * 2) / plan.cols;
  const cellHeight = (size.height - margin * 2) / plan.rows;
  const output = await PDFDocument.create();
  const embedded = await output.embedPages(source.getPages());
  const sheetWidth = size.width * MM_TO_POINTS;
  const sheetHeight = size.height * MM_TO_POINTS;

  for (const side of plan.sides) {
    const page = output.addPage([sheetWidth, sheetHeight]);
    for (const placement of side.placements) {
      const sourcePage = embedded[placement.page - 1];
      if (!sourcePage) continue;
      const x = margin + placement.col * cellWidth;
      const y = margin + (plan.rows - 1 - placement.row) * cellHeight;
      drawPageAt(page, sourcePage, x, y, cellWidth, cellHeight, placement.rotation);
    }
    if (settings.guides) drawGuides(page, plan, sheetWidth, sheetHeight);
  }

  const bytes = await output.save();
  return {
    blob: new Blob([bytes.slice().buffer], { type: "application/pdf" }),
    name: `${baseName(file.name)}-${settings.fold}.pdf`,
    sheets: plan.sides.length,
    pages: source.getPageCount(),
  };
}
