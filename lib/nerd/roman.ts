const numeralPairs: { symbol: string; value: number }[] = [
  { symbol: "M", value: 1000 },
  { symbol: "CM", value: 900 },
  { symbol: "D", value: 500 },
  { symbol: "CD", value: 400 },
  { symbol: "C", value: 100 },
  { symbol: "XC", value: 90 },
  { symbol: "L", value: 50 },
  { symbol: "XL", value: 40 },
  { symbol: "X", value: 10 },
  { symbol: "IX", value: 9 },
  { symbol: "V", value: 5 },
  { symbol: "IV", value: 4 },
  { symbol: "I", value: 1 },
];

const symbolValues: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
  M: 1000,
};

const subtractive: Record<string, string[]> = {
  I: ["V", "X"],
  X: ["L", "C"],
  C: ["D", "M"],
};

export type RomanStep = { symbol: string; value: number; left: number };

/** Canonical Roman numeral for a whole number from 1 to 3999. */
export function numberToRoman(input: number): string {
  if (!Number.isInteger(input) || input < 1 || input > 3999) {
    throw new Error("Use a whole number from 1 to 3999.");
  }
  let left = input;
  let output = "";
  for (const pair of numeralPairs) {
    while (left >= pair.value) {
      output += pair.symbol;
      left -= pair.value;
    }
  }
  return output;
}

/** Each step of the build, biggest pair first. */
export function romanSteps(input: number): RomanStep[] {
  if (!Number.isInteger(input) || input < 1 || input > 3999) return [];
  let left = input;
  const steps: RomanStep[] = [];
  for (const pair of numeralPairs) {
    while (left >= pair.value) {
      left -= pair.value;
      steps.push({ symbol: pair.symbol, value: pair.value, left });
    }
  }
  return steps;
}

export type RomanResult = { value?: number; error?: string };

/** Read a Roman numeral and reject the forms that the rules do not allow. */
export function romanToNumber(raw: string): RomanResult {
  const input = raw.trim().toUpperCase();
  if (!input) return { error: "Type a Roman numeral, such as XIV." };
  if (!/^[IVXLCDM]+$/.test(input)) {
    const bad = [...new Set(input.split(""))].find((character) => !"IVXLCDM".includes(character));
    return { error: `"${bad}" is not a Roman numeral. Use I, V, X, L, C, D and M only.` };
  }

  // Read the value by adding a symbol, or subtracting it when a bigger one follows.
  let total = 0;
  for (let index = 0; index < input.length; index += 1) {
    const value = symbolValues[input[index]];
    const next = symbolValues[input[index + 1]] ?? 0;
    total += value < next ? -value : value;
  }

  // A form is valid only when it reads back as the same string.
  let canonical = "";
  try {
    canonical = numberToRoman(total);
  } catch {
    return { error: "That value is outside 1 to 3999." };
  }
  if (canonical !== input) {
    return { value: total, error: `That is not a valid numeral. ${total} is written ${canonical}.` };
  }
  return { value: total };
}

/** A short reason for a form that breaks the repeat or subtraction rules. */
export function whyInvalid(raw: string): string | undefined {
  const input = raw.trim().toUpperCase();
  if (!input || !/^[IVXLCDM]+$/.test(input)) return undefined;

  const runs = input.match(/(.)\1*/g) ?? [];
  for (const run of runs) {
    const symbol = run[0];
    const count = run.length;
    if ((symbol === "V" || symbol === "L" || symbol === "D") && count > 1) {
      return `${symbol} may not repeat. It is used once.`;
    }
    if ("IXCM".includes(symbol) && count > 3) {
      return `${symbol} may repeat at most three times.`;
    }
  }

  const pairs: number[] = [];
  for (let index = 0; index < input.length - 1; index += 1) {
    const current = input[index];
    const next = input[index + 1];
    if (symbolValues[current] < symbolValues[next]) {
      const allowed = subtractive[current];
      if (!allowed) {
        return `${current} never comes before a bigger symbol. Use ${next} on its own where you can.`;
      }
      if (!allowed.includes(next)) {
        return `${current} may only come before ${allowed.join(" or ")}, not before ${next}.`;
      }
      if (input[index - 1] === current) {
        return `${current} subtracts only once. A repeated ${current} adds up instead.`;
      }
      pairs.push(index);
    }
  }

  for (let index = 1; index < pairs.length; index += 1) {
    if (pairs[index] - pairs[index - 1] === 1) {
      return "Two subtractive pairs cannot sit next to each other.";
    }
  }
  return undefined;
}
