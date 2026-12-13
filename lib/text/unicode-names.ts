export type UnicodeNames = {
  name: (code: number) => string | undefined;
  block: (code: number) => string | undefined;
};

type Range = [start: number, end: number, label: string];

const L = "G GG N D DD R M B BB S SS J JJ C K T P H".split(" ");
const V = "A AE YA YAE EO E YEO YE O WA WAE OE YO U WEO WE WI YU EU YI I".split(" ");
const T = " G GG GS N NJ NH D L LG LM LB LS LT LP LH M B BS S SS NG J C K T P H".split(" ");

function hangul(code: number): string | undefined {
  const value = code - 0xac00;
  if (value < 0 || value >= 11172) return undefined;
  return `HANGUL SYLLABLE ${L[Math.floor(value / 588)]}${V[Math.floor((value % 588) / 28)]}${T[value % 28]}`;
}

function within(ranges: Range[], code: number): Range | undefined {
  let low = 0;
  let high = ranges.length - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const range = ranges[middle]!;
    if (code < range[0]) high = middle - 1;
    else if (code > range[1]) low = middle + 1;
    else return range;
  }
  return undefined;
}

export function parseNames(text: string): UnicodeNames {
  const names = new Map<number, string>();
  const blocks: Range[] = [];
  const runs: Range[] = [];
  let code = -1;

  for (const raw of text.split("\n")) {
    const line = raw.replace(/\r$/, "");
    const head = line[0];
    if (!line || head === "#") continue;
    const separator = line.indexOf(";");

    if (head === "B" || head === "R") {
      const [start, end, label] = line.slice(1).split(";");
      (head === "B" ? blocks : runs).push([
        parseInt(start!, 16),
        parseInt(end!, 16),
        label!,
      ]);
      continue;
    }

    code += separator ? parseInt(line.slice(0, separator), 16) : 1;
    names.set(code, line.slice(separator + 1));
  }

  return {
    name: (value) => {
      const run = within(runs, value);
      return run ? run[2] + value.toString(16).toUpperCase() : (names.get(value) ?? hangul(value));
    },
    block: (value) => within(blocks, value)?.[2],
  };
}

let loading: Promise<UnicodeNames | undefined> | undefined;

export function loadUnicodeNames(): Promise<UnicodeNames | undefined> {
  return (loading ??= fetch("/data/unicode-names.txt")
    .then((response) => (response.ok ? response.text() : Promise.reject(new Error(response.statusText))))
    .then(parseNames)
    .catch(() => undefined));
}
