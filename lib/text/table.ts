export type TableAlign = "left" | "center" | "right";

export type ParsedTable = {
  header: string[];
  rows: string[][];
  delimiter: "tab" | "pipe" | "comma";
};

function parseCommaRow(line: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quoted) {
      if (char === '"' && line[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      cells.push(cell);
      cell = "";
    } else {
      cell += char;
    }
  }

  cells.push(cell);
  return cells.map((value) => value.trim());
}

export function parseTable(input: string, firstRowIsHeader = true): ParsedTable | { error: string } {
  const lines = input
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .filter((line) => line.trim());
  if (!lines.length) return { error: "Paste at least one row." };

  const delimiter = lines[0].includes("\t")
    ? "tab"
    : lines[0].includes("|")
      ? "pipe"
      : lines[0].includes(",")
        ? "comma"
        : null;
  if (!delimiter) return { error: "Separate the cells with a tab, a comma or a pipe." };

  const split = (line: string): string[] => {
    if (delimiter === "comma") return parseCommaRow(line);
    const parts = line.split(delimiter === "tab" ? "\t" : "|").map((cell) => cell.trim());
    if (delimiter === "pipe") {
      if (!parts[0]) parts.shift();
      if (parts.length && !parts[parts.length - 1]) parts.pop();
    }
    return parts;
  };

  const rows = lines.map(split);
  const width = Math.max(...rows.map((row) => row.length));
  const padded = rows.map((row) => [...row, ...Array.from({ length: width - row.length }, () => "")]);
  const header = firstRowIsHeader
    ? padded[0]
    : padded[0].map((_, index) => `Column ${index + 1}`);

  return {
    header,
    rows: firstRowIsHeader ? padded.slice(1) : padded,
    delimiter,
  };
}

export function toMarkdown(header: string[], rows: string[][], aligns: TableAlign[]): string {
  const widths = header.map((cell, index) =>
    Math.max(3, cell.length, ...rows.map((row) => (row[index] ?? "").length)),
  );
  const line = (cells: string[]) =>
    `| ${cells.map((cell, index) => (cell ?? "").padEnd(widths[index])).join(" | ")} |`;
  const rule = header.map((_, index) => {
    const width = widths[index];
    const align = aligns[index] ?? "left";
    if (align === "center") return `:${"-".repeat(Math.max(1, width - 2))}:`;
    if (align === "right") return `${"-".repeat(Math.max(2, width - 1))}:`;
    return "-".repeat(width);
  });

  return [line(header), `| ${rule.join(" | ")} |`, ...rows.map(line)].join("\n");
}
