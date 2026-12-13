export type InvisibleHit = {
  code: number;
  char: string;
  label: string;
  count: number;
};

type Rule = { label: string; space?: boolean };

const RULES = new Map<number, Rule>([
  [0x00a0, { label: "No-break space", space: true }],
  [0x00ad, { label: "Soft hyphen" }],
  [0x034f, { label: "Combining grapheme joiner" }],
  [0x061c, { label: "Arabic letter mark" }],
  [0x115f, { label: "Hangul choseong filler", space: true }],
  [0x1160, { label: "Hangul jungseong filler", space: true }],
  [0x17b4, { label: "Khmer vowel inherent aq" }],
  [0x17b5, { label: "Khmer vowel inherent aa" }],
  [0x180b, { label: "Mongolian free variation selector" }],
  [0x180c, { label: "Mongolian free variation selector" }],
  [0x180d, { label: "Mongolian free variation selector" }],
  [0x180e, { label: "Mongolian vowel separator", space: true }],
  [0x2000, { label: "En quad", space: true }],
  [0x2001, { label: "Em quad", space: true }],
  [0x2002, { label: "En space", space: true }],
  [0x2003, { label: "Em space", space: true }],
  [0x2004, { label: "Three-per-em space", space: true }],
  [0x2005, { label: "Four-per-em space", space: true }],
  [0x2006, { label: "Six-per-em space", space: true }],
  [0x2007, { label: "Figure space", space: true }],
  [0x2008, { label: "Punctuation space", space: true }],
  [0x2009, { label: "Thin space", space: true }],
  [0x200a, { label: "Hair space", space: true }],
  [0x200b, { label: "Zero-width space" }],
  [0x200c, { label: "Zero-width non-joiner" }],
  [0x200d, { label: "Zero-width joiner" }],
  [0x200e, { label: "Left-to-right mark" }],
  [0x200f, { label: "Right-to-left mark" }],
  [0x202a, { label: "Left-to-right embedding" }],
  [0x202b, { label: "Right-to-left embedding" }],
  [0x202c, { label: "Pop directional formatting" }],
  [0x202d, { label: "Left-to-right override" }],
  [0x202e, { label: "Right-to-left override" }],
  [0x202f, { label: "Narrow no-break space", space: true }],
  [0x205f, { label: "Medium mathematical space", space: true }],
  [0x2060, { label: "Word joiner" }],
  [0x2061, { label: "Function application" }],
  [0x2062, { label: "Invisible times" }],
  [0x2063, { label: "Invisible separator" }],
  [0x2064, { label: "Invisible plus" }],
  [0x2066, { label: "Left-to-right isolate" }],
  [0x2067, { label: "Right-to-left isolate" }],
  [0x2068, { label: "First strong isolate" }],
  [0x2069, { label: "Pop directional isolate" }],
  [0x3000, { label: "Ideographic space", space: true }],
  [0x3164, { label: "Hangul filler", space: true }],
  [0xfeff, { label: "Byte order mark" }],
  [0xffa0, { label: "Halfwidth Hangul filler", space: true }],
]);

function ruleFor(code: number): Rule | undefined {
  const rule = RULES.get(code);
  if (rule) return rule;
  const control =
    code <= 8 || code === 11 || code === 12 || (code >= 13 && code <= 31) || (code >= 127 && code <= 159);
  return control ? { label: "Control character" } : undefined;
}

export function findInvisible(text: string): InvisibleHit[] {
  const counts = new Map<number, number>();
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    if (!ruleFor(code)) continue;
    counts.set(code, (counts.get(code) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([code, count]) => ({ code, char: String.fromCodePoint(code), count, label: ruleFor(code)?.label ?? "" }))
    .sort((a, b) => b.count - a.count || a.code - b.code);
}

export function cleanInvisible(text: string, keepLineBreaks = true): string {
  let clean = "";
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    const rule = ruleFor(code);
    if (!rule) {
      clean += char;
      continue;
    }
    if (code === 13) continue;
    if (code === 10) {
      if (keepLineBreaks) clean += char;
      continue;
    }
    if (rule.space) clean += " ";
  }
  return clean;
}

export function codeLabel(code: number): string {
  return `U+${code.toString(16).toUpperCase().padStart(4, "0")}`;
}
