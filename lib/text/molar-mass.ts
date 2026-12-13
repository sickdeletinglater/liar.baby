const ELEMENTS: [string, number][] = [
  ["H", 1.008],
  ["He", 4.0026],
  ["Li", 6.94],
  ["Be", 9.0122],
  ["B", 10.81],
  ["C", 12.011],
  ["N", 14.007],
  ["O", 15.999],
  ["F", 18.998],
  ["Ne", 20.18],
  ["Na", 22.99],
  ["Mg", 24.305],
  ["Al", 26.982],
  ["Si", 28.085],
  ["P", 30.974],
  ["S", 32.06],
  ["Cl", 35.45],
  ["Ar", 39.948],
  ["K", 39.098],
  ["Ca", 40.078],
  ["Sc", 44.956],
  ["Ti", 47.867],
  ["V", 50.942],
  ["Cr", 51.996],
  ["Mn", 54.938],
  ["Fe", 55.845],
  ["Co", 58.933],
  ["Ni", 58.693],
  ["Cu", 63.546],
  ["Zn", 65.38],
  ["Ga", 69.723],
  ["Ge", 72.63],
  ["As", 74.922],
  ["Se", 78.971],
  ["Br", 79.904],
  ["Kr", 83.798],
  ["Rb", 85.468],
  ["Sr", 87.62],
  ["Y", 88.906],
  ["Zr", 91.224],
  ["Nb", 92.906],
  ["Mo", 95.95],
  ["Tc", 98],
  ["Ru", 101.07],
  ["Rh", 102.91],
  ["Pd", 106.42],
  ["Ag", 107.87],
  ["Cd", 112.41],
  ["In", 114.82],
  ["Sn", 118.71],
  ["Sb", 121.76],
  ["Te", 127.6],
  ["I", 126.9],
  ["Xe", 131.29],
  ["Cs", 132.91],
  ["Ba", 137.33],
  ["La", 138.91],
  ["Ce", 140.12],
  ["Pr", 140.91],
  ["Nd", 144.24],
  ["Pm", 145],
  ["Sm", 150.36],
  ["Eu", 151.96],
  ["Gd", 157.25],
  ["Tb", 158.93],
  ["Dy", 162.5],
  ["Ho", 164.93],
  ["Er", 167.26],
  ["Tm", 168.93],
  ["Yb", 173.05],
  ["Lu", 174.97],
  ["Hf", 178.49],
  ["Ta", 180.95],
  ["W", 183.84],
  ["Re", 186.21],
  ["Os", 190.23],
  ["Ir", 192.22],
  ["Pt", 195.08],
  ["Au", 196.97],
  ["Hg", 200.59],
  ["Tl", 204.38],
  ["Pb", 207.2],
  ["Bi", 208.98],
  ["Po", 209],
  ["At", 210],
  ["Rn", 222],
  ["Fr", 223],
  ["Ra", 226],
  ["Ac", 227],
  ["Th", 232.04],
  ["Pa", 231.04],
  ["U", 238.03],
  ["Np", 237],
  ["Pu", 244],
  ["Am", 243],
  ["Cm", 247],
  ["Bk", 247],
  ["Cf", 251],
  ["Es", 252],
  ["Fm", 257],
  ["Md", 258],
  ["No", 259],
  ["Lr", 266],
  ["Rf", 267],
  ["Db", 268],
  ["Sg", 269],
  ["Bh", 270],
  ["Hs", 277],
  ["Mt", 278],
  ["Ds", 281],
  ["Rg", 282],
  ["Cn", 285],
  ["Nh", 286],
  ["Fl", 289],
  ["Mc", 290],
  ["Lv", 293],
  ["Ts", 294],
  ["Og", 294],
];

const WEIGHTS = new Map(ELEMENTS);

type Composition = Map<string, number>;

export type MolarPart = {
  symbol: string;
  count: number;
  mass: number;
  percent: number;
};

export type MolarResult = {
  formula: string;
  mass: number;
  parts: MolarPart[];
};

function readNumber(text: string, index: number): { value: number; index: number } {
  let digits = "";
  while (index < text.length && /\d/.test(text[index])) {
    digits += text[index];
    index += 1;
  }
  return { value: digits ? Number(digits) : 1, index };
}

function parseGroup(text: string, start: number, close?: string): { counts: Composition; index: number } {
  const counts: Composition = new Map();
  let index = start;

  while (index < text.length) {
    const char = text[index];

    if (close && char === close) return { counts, index: index + 1 };
    if (char === ")" || char === "]" || char === "}") {
      throw new Error(close ? `Expected "${close}" before "${char}".` : `Unmatched "${char}".`);
    }

    if (char === "(" || char === "[" || char === "{") {
      const innerClose = char === "(" ? ")" : char === "[" ? "]" : "}";
      const inner = parseGroup(text, index + 1, innerClose);
      const multiplier = readNumber(text, inner.index);
      index = multiplier.index;
      for (const [symbol, count] of inner.counts) {
        counts.set(symbol, (counts.get(symbol) ?? 0) + count * multiplier.value);
      }
      continue;
    }

    if (/[A-Z]/.test(char)) {
      let symbol = char;
      index += 1;
      while (index < text.length && /[a-z]/.test(text[index])) {
        symbol += text[index];
        index += 1;
      }
      if (!WEIGHTS.has(symbol)) throw new Error(`Unknown element "${symbol}".`);
      const multiplier = readNumber(text, index);
      index = multiplier.index;
      counts.set(symbol, (counts.get(symbol) ?? 0) + multiplier.value);
      continue;
    }

    throw new Error(`Unexpected "${char}" in the formula.`);
  }

  if (close) throw new Error(`Missing "${close}".`);
  return { counts, index };
}

export function molarMass(input: string): MolarResult | { error: string } {
  const formula = input.replace(/\s+/g, "");
  if (!formula) return { error: "Enter a formula, such as C6H12O6." };

  const groups = formula.split(/[·*.]/).filter(Boolean);
  if (!groups.length) return { error: "Enter a formula." };

  const total: Composition = new Map();
  try {
    for (const group of groups) {
      const lead = readNumber(group, 0);
      const parsed = parseGroup(group, lead.index);
      for (const [symbol, count] of parsed.counts) {
        total.set(symbol, (total.get(symbol) ?? 0) + count * lead.value);
      }
    }
  } catch (cause) {
    return { error: cause instanceof Error ? cause.message : "The formula could not be read." };
  }

  const mass = [...total].reduce((sum, [symbol, count]) => sum + (WEIGHTS.get(symbol) ?? 0) * count, 0);
  const parts = [...total]
    .map(([symbol, count]) => {
      const elementMass = (WEIGHTS.get(symbol) ?? 0) * count;
      return {
        symbol,
        count,
        mass: Number(elementMass.toFixed(3)),
        percent: mass ? (elementMass / mass) * 100 : 0,
      };
    })
    .sort((a, b) => b.mass - a.mass);

  return { formula, mass: Number(mass.toFixed(3)), parts };
}

export const ELEMENT_COUNT = ELEMENTS.length;
