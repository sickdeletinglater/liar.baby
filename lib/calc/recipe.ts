const NUMBER = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)/;

const UNITS = new Set([
  "cup",
  "cups",
  "tbsp",
  "tsp",
  "teaspoon",
  "teaspoons",
  "tablespoon",
  "tablespoons",
  "g",
  "kg",
  "ml",
  "l",
  "oz",
  "lb",
  "lbs",
  "pound",
  "pounds",
  "ounce",
  "ounces",
  "pint",
  "pints",
  "quart",
  "quarts",
  "gallon",
  "gallons",
  "pinch",
  "pinches",
  "clove",
  "cloves",
  "can",
  "cans",
  "slice",
  "slices",
  "large",
  "medium",
  "small",
  "packet",
  "packets",
]);

export type RecipeIngredient = {
  raw: string;
  amount: number | null;
  unit: string;
  name: string;
};

function parseAmount(token: string): number {
  const mixed = token.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const fraction = token.match(/^(\d+)\/(\d+)$/);
  if (fraction) return Number(fraction[1]) / Number(fraction[2]);
  return Number(token.replace(",", "."));
}

export function parseIngredient(line: string): RecipeIngredient | null {
  const raw = line.trim();
  if (!raw) return null;
  const match = raw.match(NUMBER);
  if (!match) {
    return { raw, amount: null, unit: "", name: raw };
  }
  const amount = parseAmount(match[1]);
  const rest = raw.slice(match[0].length).trim();
  const tokens = rest.split(/\s+/).filter(Boolean);
  const first = tokens[0] ?? "";
  const hasUnit = UNITS.has(first.toLowerCase());
  return {
    raw,
    amount: Number.isFinite(amount) ? amount : null,
    unit: hasUnit ? first : "",
    name: hasUnit ? tokens.slice(1).join(" ") : rest,
  };
}

export function formatAmount(value: number): string {
  if (!Number.isFinite(value)) return "";
  const rounded = Math.round(value * 100) / 100;
  const whole = Math.floor(rounded);
  const fraction = rounded - whole;
  const known = [
    [1 / 8, "1/8"],
    [1 / 4, "1/4"],
    [1 / 3, "1/3"],
    [1 / 2, "1/2"],
    [2 / 3, "2/3"],
    [3 / 4, "3/4"],
    [7 / 8, "7/8"],
  ] as const;

  if (fraction < 0.02) return String(whole);
  const found = known.find(([size]) => Math.abs(fraction - size) < 0.02);
  if (found) return whole > 0 ? `${whole} ${found[1]}` : found[1];
  return String(Number(rounded.toFixed(2)));
}

export function scaleRecipe(
  lines: string[],
  factor: number,
): { ingredient: RecipeIngredient; scaled: string }[] {
  return lines
    .map(parseIngredient)
    .filter((item): item is RecipeIngredient => item !== null)
    .map((ingredient) => {
      if (ingredient.amount === null) {
        return { ingredient, scaled: ingredient.raw };
      }
      const amount = formatAmount(ingredient.amount * factor);
      return {
        ingredient,
        scaled: `${amount}${ingredient.unit ? ` ${ingredient.unit}` : ""}`,
      };
    });
}

export const DEFAULT_RECIPE = `2 cups flour
1 tsp salt
3 eggs
1/2 cup milk
2 tbsp olive oil
1 onion`;
