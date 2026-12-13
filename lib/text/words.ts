const ONES = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];

const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

const SCALES = ["", "thousand", "million", "billion", "trillion"];

function underThousand(value: number): string {
  if (value < 20) return ONES[value];
  if (value < 100) {
    const tens = Math.floor(value / 10);
    const rest = value % 10;
    return rest ? `${TENS[tens]}-${ONES[rest]}` : TENS[tens];
  }
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  return rest ? `${ONES[hundreds]} hundred and ${underThousand(rest)}` : `${ONES[hundreds]} hundred`;
}

export function integerToWords(value: number): string {
  if (value === 0) return "zero";

  const groups: number[] = [];
  let rest = value;
  while (rest > 0) {
    groups.push(rest % 1000);
    rest = Math.floor(rest / 1000);
  }

  const parts: string[] = [];
  for (let index = groups.length - 1; index >= 0; index -= 1) {
    const group = groups[index];
    if (!group) continue;
    const words = underThousand(group);
    parts.push(SCALES[index] ? `${words} ${SCALES[index]}` : words);
  }

  if (parts.length > 1 && groups[0] > 0 && groups[0] < 100) {
    return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  }
  return parts.join(", ");
}

export function numberToWords(input: string): { words: string } | { error: string } {
  const clean = input.replace(/[,\s_]/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(clean)) return { error: "Enter a number, such as 1234.50." };

  const negative = clean.startsWith("-");
  const [whole, fraction = ""] = clean.replace("-", "").split(".");
  if (whole.length > 15) return { error: "Use a number below one quadrillion." };

  const words = integerToWords(Number(whole));
  const result = fraction
    ? `${words} point ${[...fraction].map((digit) => ONES[Number(digit)]).join(" ")}`
    : words;

  return { words: negative ? `minus ${result}` : result };
}

export function chequeWords(input: string): { words: string } | { error: string } {
  const clean = input.replace(/[,\s_]/g, "");
  if (!/^\d+(\.\d{0,2})?$/.test(clean)) {
    return { error: "Use a positive amount with up to two decimals." };
  }

  const [whole, fraction = ""] = clean.split(".");
  if (whole.length > 15) return { error: "Use an amount below one quadrillion." };

  const cents = fraction.padEnd(2, "0").slice(0, 2);
  return { words: `${integerToWords(Number(whole))} and ${cents}/100` };
}
