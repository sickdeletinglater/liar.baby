import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { MM_TO_POINTS, paperById } from "./imposition";

export type WeekStart = "monday" | "sunday";

export type CalendarOptions = {
  year: number;
  /** 0 to 11 for one month, null for the whole year. */
  month: number | null;
  weekStart: WeekStart;
  weekNumbers: boolean;
  paperId: string;
};

const mm = (value: number) => value * MM_TO_POINTS;
const ink = rgb(0.11, 0.11, 0.13);
const muted = rgb(0.42, 0.42, 0.47);
const grid = rgb(0.78, 0.78, 0.82);

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

export function isoWeek(date: Date): number {
  const copy = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = copy.getUTCDay() || 7;
  copy.setUTCDate(copy.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(copy.getUTCFullYear(), 0, 1));
  return Math.ceil(((copy.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

/** Six-by-seven grid of day numbers for one month, with nulls where the month has no day. */
export function monthCells(year: number, month: number, weekStart: WeekStart): (number | null)[][] {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = weekStart === "monday" ? (first.getDay() + 6) % 7 : first.getDay();

  const cells: (number | null)[] = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);

  const rows: (number | null)[][] = [];
  for (let index = 0; index < cells.length; index += 7) rows.push(cells.slice(index, index + 7));
  return rows;
}

export function weekNumberFor(year: number, month: number, row: number, weekStart: WeekStart): number {
  const first = new Date(year, month, 1);
  const offset = weekStart === "monday" ? (first.getDay() + 6) % 7 : first.getDay();
  const rowStart = new Date(year, month, 1 - offset + row * 7);
  const monday = weekStart === "monday" ? rowStart : new Date(rowStart.getTime() + 86400000);
  return isoWeek(monday);
}

type Text = (text: string, x: number, top: number, size: number, font: PDFFont, colour?: ReturnType<typeof rgb>) => void;

function textAt(page: PDFPage): Text {
  const height = page.getHeight();
  return (text, x, top, size, font, colour = ink) => {
    page.drawText(text, { x, y: height - top - size * 0.82, size, font, color: colour });
  };
}

function drawMonthBlock(
  page: PDFPage,
  fonts: { regular: PDFFont; bold: PDFFont },
  options: {
    x: number;
    top: number;
    width: number;
    height: number;
    year: number;
    month: number;
    weekStart: WeekStart;
    weekNumbers: boolean;
    titleSize: number;
    daySize: number;
    compact: boolean;
    showTitle?: boolean;
  },
) {
  const put = textAt(page);
  const { x, top, width, height, year, month, compact } = options;
  const rows = monthCells(year, month, options.weekStart);
  const titleHeight = options.showTitle === false ? 0 : options.titleSize * 1.9;
  const headerHeight = options.daySize * 1.9;
  const weekColumn = options.weekNumbers && !compact ? options.daySize * 2.1 : 0;
  const bodyTop = top + titleHeight + headerHeight;
  const cellWidth = (width - weekColumn) / 7;
  const cellHeight = (height - titleHeight - headerHeight) / rows.length;

  if (options.showTitle !== false) {
    put(`${MONTH_NAMES[month]} ${year}`, x, top, options.titleSize, fonts.bold);
  }

  const dayNames = compact ? DAY_LETTERS : DAY_NAMES;
  for (let index = 0; index < 7; index += 1) {
    const left = x + weekColumn + index * cellWidth;
    if (!compact) {
      page.drawLine({
        start: { x: left, y: page.getHeight() - (bodyTop - 2) },
        end: { x: left + cellWidth, y: page.getHeight() - (bodyTop - 2) },
        color: grid,
        thickness: 0.5,
      });
    }
    put(dayNames[index], left + 2, top + titleHeight - options.daySize * 0.2, options.daySize * 0.8, fonts.regular, muted);
  }

  if (options.weekNumbers && !compact) {
    put("Wk", x + 2, top + titleHeight - options.daySize * 0.2, options.daySize * 0.8, fonts.regular, muted);
  }

  for (let row = 0; row < rows.length; row += 1) {
    const rowTop = bodyTop + row * cellHeight;
    if (row > 0) {
      page.drawLine({
        start: { x, y: page.getHeight() - rowTop },
        end: { x: x + width, y: page.getHeight() - rowTop },
        color: grid,
        thickness: 0.5,
      });
    }

    if (options.weekNumbers && !compact) {
      put(
        String(weekNumberFor(year, month, row, options.weekStart)),
        x + 2,
        rowTop + 2,
        options.daySize * 0.75,
        fonts.regular,
        muted,
      );
    }

    for (let column = 0; column < 7; column += 1) {
      const day = rows[row][column];
      const left = x + weekColumn + column * cellWidth;
      if (column > 0) {
        page.drawLine({
          start: { x: left, y: page.getHeight() - rowTop },
          end: { x: left, y: page.getHeight() - rowTop - cellHeight },
          color: grid,
          thickness: 0.5,
        });
      }
      if (day !== null) {
        put(String(day), left + 2.5, rowTop + 2, options.daySize, fonts.bold);
      }
    }
  }

}

export async function buildCalendarPdf(options: CalendarOptions): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const paper = paperById(options.paperId);
  const year = Math.min(2200, Math.max(1900, Math.round(options.year)));

  if (options.month !== null) {
    const page = doc.addPage([mm(paper.widthMm), mm(paper.heightMm)]);
    const margin = mm(15);
    const top = margin;
    const put = textAt(page);
    const headingSize = 26;

    put(`${MONTH_NAMES[options.month]} ${year}`, margin, top, headingSize, bold);
    const note = options.weekStart === "monday" ? "Week starts Monday" : "Week starts Sunday";
    put(note, margin, top + headingSize * 1.25, 9, regular, muted);

    const gridTop = top + headingSize * 1.35 + 9;
    const availableWidth = page.getWidth() - margin * 2;
    const availableHeight = page.getHeight() - gridTop - margin;
    drawMonthBlock(page, { regular, bold }, {
      x: margin,
      top: gridTop,
      width: availableWidth,
      height: availableHeight,
      year,
      month: options.month,
      weekStart: options.weekStart,
      weekNumbers: options.weekNumbers,
      titleSize: 0,
      daySize: 11,
      compact: false,
      showTitle: false,
    });

    return doc.save();
  }

  const page = doc.addPage([mm(paper.heightMm), mm(paper.widthMm)]);
  const margin = mm(12);
  const put = textAt(page);
  put(String(year), margin, margin, 20, bold);
  put(
    options.weekStart === "monday" ? "Weeks start Monday" : "Weeks start Sunday",
    margin,
    margin + 24,
    8.5,
    regular,
    muted,
  );

  const width = page.getWidth() - margin * 2;
  const height = page.getHeight() - margin - (margin + 40);
  const columns = 4;
  const rows = 3;
  const gapX = mm(6);
  const gapY = mm(7);
  const blockWidth = (width - gapX * (columns - 1)) / columns;
  const blockHeight = (height - gapY * (rows - 1)) / rows;

  for (let month = 0; month < 12; month += 1) {
    const column = month % columns;
    const row = Math.floor(month / columns);
    drawMonthBlock(page, { regular, bold }, {
      x: margin + column * (blockWidth + gapX),
      top: margin + 40 + row * (blockHeight + gapY),
      width: blockWidth,
      height: blockHeight,
      year,
      month,
      weekStart: options.weekStart,
      weekNumbers: false,
      titleSize: 9.5,
      daySize: 6.4,
      compact: true,
      showTitle: true,
    });
  }

  return doc.save();
}
