export type GlyphCategory = {
  name: string;
  ranges: [number, number][];
};

export type GlyphFormat = "char" | "html" | "css" | "js";

export const categories: GlyphCategory[] = [
  { name: "Latin Basic", ranges: [[0x0020, 0x007f]] },
  {
    name: "Latin Extended",
    ranges: [
      [0x0080, 0x00ff],
      [0x0100, 0x017f],
    ],
  },
  { name: "Greek", ranges: [[0x0370, 0x03ff]] },
  { name: "Cyrillic", ranges: [[0x0400, 0x04ff]] },
  { name: "Punctuation", ranges: [[0x2000, 0x206f]] },
  { name: "Currency", ranges: [[0x20a0, 0x20cf]] },
  { name: "Arrows", ranges: [[0x2190, 0x21ff]] },
  { name: "Math Operators", ranges: [[0x2200, 0x22ff]] },
  { name: "Box Drawing", ranges: [[0x2500, 0x257f]] },
  { name: "Geometric Shapes", ranges: [[0x25a0, 0x25ff]] },
  { name: "Symbols", ranges: [[0x2600, 0x26ff]] },
  { name: "Dingbats", ranges: [[0x2700, 0x27bf]] },
  {
    name: "Emoji",
    ranges: [
      [0x1f300, 0x1f5ff],
      [0x1f600, 0x1f64f],
      [0x1f680, 0x1f6ff],
    ],
  },
];

export function codesForCategory(name: string): number[] {
  const category = categories.find((item) => item.name === name);
  if (!category) return [];
  const codes: number[] = [];
  for (const [start, end] of category.ranges) {
    for (let code = start; code <= end; code += 1) codes.push(code);
  }
  return codes;
}

export function categoryForCode(code: number): string | undefined {
  return categories.find((category) =>
    category.ranges.some(([start, end]) => code >= start && code <= end),
  )?.name;
}

export function filterCodes(codes: number[], search: string): number[] {
  const query = search.trim().toLowerCase();
  if (!query) return codes;
  return codes.filter((code) => {
    const hex = code.toString(16).toLowerCase();
    return (
      String.fromCodePoint(code) === search.trim() ||
      hex.includes(query) ||
      `u+${hex}`.includes(query)
    );
  });
}

export function codeLabel(code: number): string {
  return `U+${code.toString(16).toUpperCase().padStart(4, "0")}`;
}

export function codeText(code: number, format: GlyphFormat): string {
  const hex = code.toString(16);
  switch (format) {
    case "char":
      return String.fromCodePoint(code);
    case "html":
      return `&#x${hex};`;
    case "css":
      return `\\${hex}`;
    case "js":
      return code <= 0xffff ? `\\u${hex.padStart(4, "0")}` : `\\u{${hex}}`;
  }
}
