import core from "./shavian-core.json";
import { arpabetToShavian } from "./shavian-phonemes";
import { heuristicTransliterate } from "./shavian-heuristic";

const DICTIONARY = core as Record<string, string[]>;

const SHORTHANDS = new Map<string, string>([
  ["the", "𐑞"],
  ["of", "𐑝"],
  ["and", "𐑯"],
  ["to", "𐑑"],
  ["for", "𐑓"],
]);

const WORD = /[a-zA-Z']+/g;
const SHAVIAN_WORD = /[\u{10450}-\u{1047F}]+/gu;

function mergeArpabets(phones: string[]): string[] {
  const merged: string[] = [];
  let index = 0;
  while (index < phones.length) {
    if (
      phones[index] === "Y" &&
      index + 1 < phones.length &&
      phones[index + 1]?.replace(/[012]$/, "") === "UW"
    ) {
      merged.push("YUW");
      index += 2;
    } else {
      merged.push(phones[index]!);
      index += 1;
    }
  }
  return merged;
}

export function spellingOf(word: string, phones: string[]): string | undefined {
  const shorthand = SHORTHANDS.get(word.toLowerCase());
  if (shorthand) return shorthand;

  let spelling = "";
  for (const phone of mergeArpabets(phones)) {
    const letter = arpabetToShavian(phone);
    if (!letter) return undefined;
    spelling += letter;
  }
  return spelling;
}

export function wordToShavian(word: string): string {
  const lower = word.toLowerCase();
  const phones = DICTIONARY[lower];
  if (phones) {
    const spelling = spellingOf(lower, phones);
    if (spelling) return spelling;
  }
  return heuristicTransliterate(word)
    .map((phoneme) => phoneme.shavian)
    .join("");
}

export function toShavian(text: string): string {
  return text.replace(WORD, (word) => wordToShavian(word));
}

const REVERSE = new Map<string, string>();

for (const [word, phones] of Object.entries(DICTIONARY)) {
  const spelling = spellingOf(word, phones);
  if (spelling && !REVERSE.has(spelling)) REVERSE.set(spelling, word);
}

for (const [word, spelling] of SHORTHANDS) {
  if (!REVERSE.has(spelling)) REVERSE.set(spelling, word);
}

export function toEnglish(text: string): string {
  const english = text.replace(SHAVIAN_WORD, (word) => REVERSE.get(word) ?? word);
  return english
    .replace(/(^|[.!?]\s+)([a-z])/g, (_match, start: string, letter: string) => {
      return start + letter.toUpperCase();
    })
    .replace(/\bi\b/g, "I");
}
