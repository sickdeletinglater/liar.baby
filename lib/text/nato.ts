const NATO: Record<string, string> = {
  A: "Alfa",
  B: "Bravo",
  C: "Charlie",
  D: "Delta",
  E: "Echo",
  F: "Foxtrot",
  G: "Golf",
  H: "Hotel",
  I: "India",
  J: "Juliett",
  K: "Kilo",
  L: "Lima",
  M: "Mike",
  N: "November",
  O: "Oscar",
  P: "Papa",
  Q: "Quebec",
  R: "Romeo",
  S: "Sierra",
  T: "Tango",
  U: "Uniform",
  V: "Victor",
  W: "Whiskey",
  X: "X-ray",
  Y: "Yankee",
  Z: "Zulu",
  "0": "Zero",
  "1": "One",
  "2": "Two",
  "3": "Three",
  "4": "Four",
  "5": "Five",
  "6": "Six",
  "7": "Seven",
  "8": "Eight",
  "9": "Nine",
};

const KEY = (word: string) => word.toLowerCase().replace(/[-\s]/g, "");

const REVERSE = new Map<string, string>(
  Object.entries(NATO).map(([character, word]) => [KEY(word), character]),
);

export function spellNato(text: string): string {
  return [...text]
    .map((character) => {
      if (/\s/.test(character)) return "/";
      return NATO[character] ?? NATO[character.toUpperCase()] ?? character;
    })
    .join(" ");
}

export function unspellNato(text: string): string {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  const output: string[] = [];

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index]!;
    if (token === "/") {
      output.push(" ");
      continue;
    }
    const pair = REVERSE.get(KEY(`${token} ${tokens[index + 1] ?? ""}`));
    if (pair) {
      output.push(pair);
      index += 1;
      continue;
    }
    output.push(REVERSE.get(KEY(token)) ?? token);
  }

  return output.join("").replace(/\s+/g, " ");
}
