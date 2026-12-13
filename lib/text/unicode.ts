import type { UnicodeNames } from "./unicode-names";

export type CodePointInfo = {
  char: string;
  code: number;
  hex: string;
  name: string;
  block: string;
  category: string;
  script: string;
  utf8: string;
  utf16: string;
  html: string;
  css: string;
  js: string;
};

const SCRIPTS: [RegExp, string][] = [
  [/\p{Script=Latin}/u, "Latin"],
  [/\p{Script=Cyrillic}/u, "Cyrillic"],
  [/\p{Script=Greek}/u, "Greek"],
  [/\p{Script=Armenian}/u, "Armenian"],
  [/\p{Script=Hebrew}/u, "Hebrew"],
  [/\p{Script=Arabic}/u, "Arabic"],
  [/\p{Script=Georgian}/u, "Georgian"],
  [/\p{Script=Devanagari}/u, "Devanagari"],
  [/\p{Script=Thai}/u, "Thai"],
  [/\p{Script=Han}/u, "Han"],
  [/\p{Script=Hiragana}/u, "Hiragana"],
  [/\p{Script=Katakana}/u, "Katakana"],
  [/\p{Script=Hangul}/u, "Hangul"],
];

function categoryOf(char: string): string {
  if (/\p{Cc}/u.test(char)) return "Control";
  if (/\p{Cf}/u.test(char)) return "Format";
  if (/\p{Cs}/u.test(char)) return "Surrogate";
  if (/\p{Zs}/u.test(char)) return "Space separator";
  if (/\p{Zl}|\p{Zp}/u.test(char)) return "Line separator";
  if (/\p{Mn}/u.test(char)) return "Nonspacing mark";
  if (/\p{Mc}/u.test(char)) return "Spacing mark";
  if (/\p{Me}/u.test(char)) return "Enclosing mark";
  if (/\p{Nd}/u.test(char)) return "Decimal number";
  if (/\p{Nl}/u.test(char)) return "Letter number";
  if (/\p{No}/u.test(char)) return "Other number";
  if (/\p{Pc}/u.test(char)) return "Connector punctuation";
  if (/\p{Pd}/u.test(char)) return "Dash punctuation";
  if (/\p{Ps}/u.test(char)) return "Open punctuation";
  if (/\p{Pe}/u.test(char)) return "Close punctuation";
  if (/\p{Pi}/u.test(char)) return "Initial punctuation";
  if (/\p{Pf}/u.test(char)) return "Final punctuation";
  if (/\p{Po}/u.test(char)) return "Other punctuation";
  if (/\p{Sm}/u.test(char)) return "Math symbol";
  if (/\p{Sc}/u.test(char)) return "Currency symbol";
  if (/\p{Sk}/u.test(char)) return "Modifier symbol";
  if (/\p{So}/u.test(char)) return "Other symbol";
  if (/\p{Lu}/u.test(char)) return "Uppercase letter";
  if (/\p{Ll}/u.test(char)) return "Lowercase letter";
  if (/\p{Lt}/u.test(char)) return "Titlecase letter";
  if (/\p{Lm}/u.test(char)) return "Modifier letter";
  if (/\p{Lo}/u.test(char)) return "Other letter";
  return "Unassigned";
}

function scriptOf(char: string): string {
  return SCRIPTS.find(([test]) => test.test(char))?.[1] ?? "Common or unknown";
}

function bytesOf(char: string): string {
  return Array.from(new TextEncoder().encode(char))
    .map((byte) => byte.toString(16).toUpperCase().padStart(2, "0"))
    .join(" ");
}

function unitsOf(char: string): string {
  return Array.from({ length: char.length }, (_, index) =>
    char.charCodeAt(index).toString(16).toUpperCase().padStart(4, "0"),
  ).join(" ");
}

export function inspectCodePoint(code: number, names?: UnicodeNames): CodePointInfo {
  const char = String.fromCodePoint(code);
  const hex = code.toString(16).toUpperCase();
  return {
    char,
    code,
    hex,
    name: names?.name(code) ?? "Unicode character",
    block: names?.block(code) ?? "Unknown block",
    category: categoryOf(char),
    script: scriptOf(char),
    utf8: bytesOf(char),
    utf16: unitsOf(char),
    html: `&#x${hex};`,
    css: `\\${hex} `,
    js: `\\u{${hex}}`,
  };
}

export function inspectText(text: string, names?: UnicodeNames): CodePointInfo[] {
  return Array.from(text).map((char) => inspectCodePoint(char.codePointAt(0) ?? 0, names));
}
