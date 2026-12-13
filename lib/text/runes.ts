const LETTERS: Record<string, string> = {
  a: "ᚨ",
  b: "ᛒ",
  c: "ᚲ",
  d: "ᛞ",
  e: "ᛖ",
  f: "ᚠ",
  g: "ᚷ",
  h: "ᚺ",
  i: "ᛁ",
  j: "ᛃ",
  k: "ᚲ",
  l: "ᛚ",
  m: "ᛗ",
  n: "ᚾ",
  o: "ᛟ",
  p: "ᛈ",
  q: "ᚲ",
  r: "ᚱ",
  s: "ᛋ",
  t: "ᛏ",
  u: "ᚢ",
  v: "ᚹ",
  w: "ᚹ",
  x: "ᚲᛋ",
  y: "ᛃ",
  z: "ᛉ",
};

const DIGRAPHS: Record<string, string> = {
  th: "ᚦ",
  ng: "ᛜ",
  ei: "ᛇ",
  ck: "ᚲ",
  ph: "ᚠ",
};

const BACK = new Map<string, string>();
for (const [latin, rune] of Object.entries(LETTERS)) {
  if (!BACK.has(rune) && rune.length === 1) BACK.set(rune, latin);
}
for (const [latin, rune] of Object.entries(DIGRAPHS)) BACK.set(rune, latin);
BACK.set("ᚲ", "k");
BACK.set("ᚹ", "w");
BACK.set("ᛃ", "y");
BACK.set("ᛥ", "st");
BACK.set("ᚡ", "v");

const DIGIT_RUNES: Record<string, string> = {
  "0": "ᚴ",
  "1": "ᚢ",
  "2": "ᛏ",
  "3": "ᚦ",
  "4": "ᚠ",
  "5": "ᚱ",
  "6": "ᚲ",
  "7": "ᚺ",
  "8": "ᚾ",
  "9": "ᛁ",
};

export function toRunes(text: string): string {
  const lower = text.toLowerCase();
  let output = "";

  for (let index = 0; index < lower.length; index += 1) {
    const pair = lower.slice(index, index + 2);
    const digraph = DIGRAPHS[pair];
    if (digraph) {
      output += digraph;
      index += 1;
      continue;
    }
    const char = lower[index];
    output += LETTERS[char] ?? DIGIT_RUNES[char] ?? text[index];
  }

  return output;
}

export function fromRunes(text: string): string {
  let output = "";
  for (const char of text) {
    output += BACK.get(char) ?? char;
  }
  return output;
}
