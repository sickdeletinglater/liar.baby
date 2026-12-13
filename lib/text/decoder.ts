export type CipherId =
  | "caesar"
  | "rot13"
  | "rot47"
  | "atbash"
  | "vigenere"
  | "affine"
  | "railfence"
  | "base64"
  | "base32"
  | "hex"
  | "binary"
  | "url"
  | "morse"
  | "a1z26"
  | "bacon";

export type ManualParams = {
  shift: number;
  key: string;
  a: number;
  b: number;
  rails: number;
};

export type Candidate = { label: string; text: string; score: number };

export const CIPHER_OPTIONS: { value: CipherId; label: string }[] = [
  { value: "caesar", label: "Caesar" },
  { value: "rot13", label: "ROT13" },
  { value: "rot47", label: "ROT47" },
  { value: "atbash", label: "Atbash" },
  { value: "vigenere", label: "Vigenère" },
  { value: "affine", label: "Affine" },
  { value: "railfence", label: "Rail fence" },
  { value: "base64", label: "Base64" },
  { value: "base32", label: "Base32" },
  { value: "hex", label: "Hex" },
  { value: "binary", label: "Binary" },
  { value: "url", label: "URL" },
  { value: "morse", label: "Morse" },
  { value: "a1z26", label: "A1Z26" },
  { value: "bacon", label: "Bacon's cipher" },
];

export const SAMPLES: { label: string; text: string }[] = [
  { label: "Caesar", text: "AOL XBPJR IYVDU MVE QBTWZ VCLY AOL SHGF KVN" },
  { label: "ROT13", text: "Abj vf gur jvagre bs bhe qvfpbagrag znqr tybevbhf fhzzre" },
  { label: "Morse", text: ".... . .-.. .-.. --- / .-- --- .-. .-.. -.." },
  { label: "Hex", text: "50 72 69 76 61 63 79 20 69 73 20 70 6f 77 65 72 2e" },
  { label: "Base64", text: "VGhlIGNyb3cgZmxpZXMgYXQgbWlkbmlnaHQu" },
];

const MORSE: Record<string, string> = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
  "0": "-----",
  "1": ".----",
  "2": "..---",
  "3": "...--",
  "4": "....-",
  "5": ".....",
  "6": "-....",
  "7": "--...",
  "8": "---..",
  "9": "----.",
};

const MORSE_BACK = Object.fromEntries(
  Object.entries(MORSE).map(([letter, code]) => [code, letter]),
);

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const COMMON = new Set([
  "the",
  "be",
  "to",
  "of",
  "and",
  "a",
  "in",
  "that",
  "have",
  "it",
  "for",
  "not",
  "on",
  "with",
  "you",
  "this",
  "but",
  "his",
  "from",
  "they",
  "say",
  "her",
  "she",
  "or",
  "will",
  "my",
  "one",
  "all",
  "would",
  "there",
  "their",
  "what",
  "so",
  "up",
  "out",
  "if",
  "about",
  "who",
  "get",
  "which",
  "go",
  "me",
  "when",
  "make",
  "can",
  "like",
  "time",
  "no",
  "just",
  "him",
  "know",
  "take",
  "people",
  "into",
  "year",
  "your",
  "good",
  "some",
  "could",
  "them",
  "see",
  "other",
  "than",
  "then",
  "now",
  "look",
  "only",
  "come",
  "its",
  "over",
  "think",
  "also",
  "back",
  "after",
  "use",
  "two",
  "how",
  "our",
  "work",
  "first",
  "well",
  "way",
  "even",
  "new",
  "want",
  "because",
  "these",
  "give",
  "day",
  "most",
  "us",
  "is",
  "was",
  "are",
  "been",
  "has",
  "had",
  "were",
  "said",
]);

export function caesar(text: string, shift: number): string {
  const move = ((shift % 26) + 26) % 26;
  return [...text]
    .map((character) => {
      const code = character.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        return String.fromCharCode(((code - 65 + move) % 26) + 65);
      }
      if (code >= 97 && code <= 122) {
        return String.fromCharCode(((code - 97 + move) % 26) + 97);
      }
      return character;
    })
    .join("");
}

export function rot47(text: string): string {
  return [...text]
    .map((character) => {
      const code = character.charCodeAt(0);
      return code >= 33 && code <= 126
        ? String.fromCharCode(33 + ((code - 33 + 47) % 94))
        : character;
    })
    .join("");
}

export function atbash(text: string): string {
  return [...text]
    .map((character) => {
      const code = character.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(90 - (code - 65));
      if (code >= 97 && code <= 122) return String.fromCharCode(122 - (code - 97));
      return character;
    })
    .join("");
}

export function vigenere(text: string, key: string, encode: boolean): string {
  const clean = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (!clean) return text;
  let position = 0;
  return [...text]
    .map((character) => {
      const code = character.charCodeAt(0);
      const upper = code >= 65 && code <= 90;
      const lower = code >= 97 && code <= 122;
      if (!upper && !lower) return character;
      const base = upper ? 65 : 97;
      const shift = clean.charCodeAt(position % clean.length) - 65;
      position += 1;
      const move = encode ? shift : -shift;
      return String.fromCharCode(((code - base + move + 26) % 26) + base);
    })
    .join("");
}

function inverse(a: number): number | null {
  const value = ((a % 26) + 26) % 26;
  for (let index = 1; index < 26; index += 1) {
    if ((value * index) % 26 === 1) return index;
  }
  return null;
}

export function affine(text: string, a: number, b: number, encode: boolean): string {
  const factor = encode ? a : inverse(a);
  if (factor === null) throw new Error("a must be coprime with 26.");
  const offset = encode ? b : -factor * b;
  return [...text]
    .map((character) => {
      const code = character.charCodeAt(0);
      const upper = code >= 65 && code <= 90;
      const lower = code >= 97 && code <= 122;
      if (!upper && !lower) return character;
      const base = upper ? 65 : 97;
      return String.fromCharCode((((code - base) * factor + offset + 6760) % 26) + base);
    })
    .join("");
}

export function railFence(text: string, rails: number, encode: boolean): string {
  const count = Math.max(2, Math.min(10, Math.round(rails)));
  if (text.length < 2) return text;
  if (encode) {
    const rows = Array.from({ length: count }, () => "");
    let row = 0;
    let step = 1;
    for (const character of text) {
      rows[row] += character;
      if (row === 0) step = 1;
      if (row === count - 1) step = -1;
      row += step;
    }
    return rows.join("");
  }

  const pattern = Array.from({ length: text.length }, () => 0);
  let row = 0;
  let step = 1;
  for (let index = 0; index < text.length; index += 1) {
    pattern[index] = row;
    if (row === 0) step = 1;
    if (row === count - 1) step = -1;
    row += step;
  }
  const sizes = Array.from({ length: count }, (_, index) =>
    pattern.filter((value) => value === index).length,
  );
  const rows: string[] = [];
  let at = 0;
  for (const size of sizes) {
    rows.push(text.slice(at, at + size));
    at += size;
  }
  const used = Array.from({ length: count }, () => 0);
  return pattern.map((value) => rows[value]![used[value]!++]!).join("");
}

function bytesToText(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("latin1").decode(bytes);
  }
}

function textToBytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

export function base64(text: string, decode: boolean): string {
  if (!decode) {
    const bytes = textToBytes(text);
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  }
  const binary = atob(text.replace(/\s+/g, ""));
  return bytesToText(Uint8Array.from(binary, (character) => character.charCodeAt(0)));
}

export function base32(text: string, decode: boolean): string {
  if (!decode) {
    const bytes = textToBytes(text);
    let bits = 0;
    let value = 0;
    let output = "";
    for (const byte of bytes) {
      value = (value << 8) | byte;
      bits += 8;
      while (bits >= 5) {
        output += BASE32[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }
    if (bits > 0) output += BASE32[(value << (5 - bits)) & 31];
    while (output.length % 8) output += "=";
    return output;
  }
  const clean = text.trim().replace(/=+$/, "").toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const character of clean) {
    const index = BASE32.indexOf(character);
    if (index < 0) throw new Error("This is not valid Base32.");
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return bytesToText(Uint8Array.from(bytes));
}

export function hex(text: string, decode: boolean): string {
  if (!decode) {
    return [...textToBytes(text)]
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join(" ");
  }
  const clean = text.replace(/0x/gi, "").replace(/[^0-9a-f]/gi, "");
  if (!clean || clean.length % 2) throw new Error("Hex needs pairs of digits.");
  const bytes = clean.match(/.{2}/g) ?? [];
  return bytesToText(Uint8Array.from(bytes, (byte) => Number.parseInt(byte, 16)));
}

export function binary(text: string, decode: boolean): string {
  if (!decode) {
    return [...textToBytes(text)]
      .map((byte) => byte.toString(2).padStart(8, "0"))
      .join(" ");
  }
  const clean = text.replace(/[^01]/g, "");
  if (!clean || clean.length % 8) throw new Error("Binary needs groups of 8 bits.");
  const bytes = clean.match(/.{8}/g) ?? [];
  return bytesToText(Uint8Array.from(bytes, (byte) => Number.parseInt(byte, 2)));
}

export function morse(text: string, decode: boolean): string {
  if (!decode) {
    return [...text.toUpperCase()]
      .map((character) => {
        if (character === " ") return "/";
        return MORSE[character] ?? "";
      })
      .filter(Boolean)
      .join(" ");
  }
  const words = text.trim().split(/\s*\/\s*/);
  return words
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .map((code) => MORSE_BACK[code] ?? "")
        .join(""),
    )
    .join(" ");
}

export function a1z26(text: string, decode: boolean): string {
  if (!decode) {
    return [...text.toUpperCase()]
      .map((character) => {
        const code = character.charCodeAt(0);
        return code >= 65 && code <= 90 ? String(code - 64) : character;
      })
      .join(" ");
  }
  return text
    .trim()
    .split(/[\s,-]+/)
    .map((value) => {
      const number = Number(value);
      return number >= 1 && number <= 26 ? String.fromCharCode(64 + number) : "";
    })
    .join("");
}

export function bacon(text: string, decode: boolean): string {
  if (!decode) {
    return [...text.toUpperCase()]
      .map((character) => {
        const index = character.charCodeAt(0) - 65;
        if (index < 0 || index > 25) return "";
        return index.toString(2).padStart(5, "0").replace(/0/g, "A").replace(/1/g, "B");
      })
      .filter(Boolean)
      .join(" ");
  }
  const clean = text.toUpperCase().replace(/[^AB]/g, "");
  if (!clean || clean.length % 5) throw new Error("Bacon's cipher needs groups of 5.");
  return (clean.match(/.{5}/g) ?? [])
    .map((group) =>
      String.fromCharCode(65 + Number.parseInt(group.replace(/A/g, "0").replace(/B/g, "1"), 2)),
    )
    .join("");
}

function html(text: string): string {
  const named: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
  };
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (whole, code: string) => {
    if (code.startsWith("#x")) return String.fromCodePoint(Number.parseInt(code.slice(2), 16));
    if (code.startsWith("#")) return String.fromCodePoint(Number.parseInt(code.slice(1), 10));
    return named[code.toLowerCase()] ?? whole;
  });
}

function printable(text: string): number {
  if (!text) return 0;
  const good = [...text].filter(
    (character) => character === "\n" || character === "\t" || character.charCodeAt(0) >= 32,
  ).length;
  return good / text.length;
}

export function englishLikeness(text: string): number {
  const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
  if (!words.length) return 0;
  const hits = words.filter((word) => COMMON.has(word)).length;
  const letters = text.toUpperCase().replace(/[^A-Z]/g, "");
  const commonLetters = [...letters].filter((letter) => "ETAOINSHRDLU".includes(letter)).length;
  return Math.min(1, hits / words.length) * 0.7 + (letters ? commonLetters / letters.length : 0) * 0.3;
}

function addCandidate(list: Candidate[], label: string, text: string): void {
  if (!text.trim() || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ufffd]/.test(text)) return;
  if (printable(text) < 0.85) return;
  list.push({ label, text, score: englishLikeness(text) });
}

export function classifyAndDecode(input: string): Candidate[] {
  const text = input.trim();
  if (!text) return [];
  const list: Candidate[] = [];
  const compact = text.replace(/\s+/g, "");

  if (/^[A-Za-z0-9+/]+={0,2}$/.test(compact) && compact.length >= 8 && compact.length % 4 === 0) {
    try {
      addCandidate(list, "Base64", base64(compact, true));
    } catch {
      /* not base64 */
    }
  }
  if (/^[A-Z2-7]+=*$/i.test(compact) && compact.length >= 8) {
    try {
      addCandidate(list, "Base32", base32(compact, true));
    } catch {
      /* not base32 */
    }
  }
  if (/^[0-9a-f\s]+$/i.test(text) && compact.length % 2 === 0 && compact.length >= 4) {
    try {
      addCandidate(list, "Hex", hex(text, true));
    } catch {
      /* not hex */
    }
  }
  if (/^[01\s]+$/.test(text) && compact.length >= 8) {
    try {
      addCandidate(list, "Binary", binary(text, true));
    } catch {
      /* not binary */
    }
  }
  if (/%[0-9a-f]{2}/i.test(text)) {
    try {
      addCandidate(list, "URL encoding", decodeURIComponent(text));
    } catch {
      /* not url encoding */
    }
  }
  if (/&(#x?[0-9a-f]+|[a-z]+);/i.test(text)) {
    addCandidate(list, "HTML entities", html(text));
  }
  if (/^[.\-\s/]+$/.test(text) && /[.-]/.test(text)) {
    addCandidate(list, "Morse", morse(text, true));
  }
  if (/^[\d\s,-]+$/.test(text) && /\d/.test(text)) {
    addCandidate(list, "A1Z26", a1z26(text, true));
  }
  if (/^[AB\s]+$/i.test(text) && compact.length >= 5) {
    try {
      addCandidate(list, "Bacon's cipher", bacon(text, true));
    } catch {
      /* not bacon */
    }
  }

  addCandidate(list, "ROT13", caesar(text, 13));
  addCandidate(list, "Atbash", atbash(text));
  addCandidate(list, "ROT47", rot47(text));

  const shifts: Candidate[] = [];
  for (let shift = 1; shift < 26; shift += 1) {
    const result = caesar(text, shift);
    addCandidate(shifts, `Caesar shift ${shift}`, result);
  }
  shifts.sort((left, right) => right.score - left.score);
  list.push(...shifts.slice(0, 3));

  const seen = new Set<string>();
  return list
    .filter((candidate) => {
      if (seen.has(candidate.text)) return false;
      seen.add(candidate.text);
      return true;
    })
    .sort((left, right) => right.score - left.score)
    .slice(0, 12);
}

export function runManual(
  input: string,
  cipher: CipherId,
  decode: boolean,
  params: ManualParams,
): string {
  switch (cipher) {
    case "caesar":
      return caesar(input, decode ? -params.shift : params.shift);
    case "rot13":
      return caesar(input, 13);
    case "rot47":
      return rot47(input);
    case "atbash":
      return atbash(input);
    case "vigenere":
      return vigenere(input, params.key, !decode);
    case "affine":
      return affine(input, params.a, params.b, !decode);
    case "railfence":
      return railFence(input, params.rails, !decode);
    case "base64":
      return base64(input, decode);
    case "base32":
      return base32(input, decode);
    case "hex":
      return hex(input, decode);
    case "binary":
      return binary(input, decode);
    case "url":
      return decode ? decodeURIComponent(input) : encodeURIComponent(input);
    case "morse":
      return morse(input, decode);
    case "a1z26":
      return a1z26(input, decode);
    case "bacon":
      return bacon(input, decode);
  }
}
