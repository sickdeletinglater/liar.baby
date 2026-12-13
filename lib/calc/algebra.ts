export type Operation =
  | "simplify"
  | "expand"
  | "factor"
  | "solve"
  | "derivative"
  | "integral";

export const OPERATIONS: { id: Operation; label: string; result: string }[] = [
  { id: "simplify", label: "Simplify", result: "Simplified" },
  { id: "expand", label: "Expand", result: "Expanded" },
  { id: "factor", label: "Factor", result: "Factored" },
  { id: "solve", label: "Solve", result: "Solutions" },
  { id: "derivative", label: "d/dx", result: "Derivative" },
  { id: "integral", label: "∫", result: "Integral" },
];

export const EXAMPLES: Record<Operation, string[]> = {
  simplify: ["(x+1)^2 - x^2", "sin(x)^2 + cos(x)^2", "(a*b)/(a*c)"],
  expand: ["(x+1)^3", "(a+b)*(a-b)", "(x+y+z)^2"],
  factor: ["x^2 - 4", "x^3 - 1", "x^2 + 5*x + 6"],
  solve: ["x^2 - 4 = 0", "2*x + 3 = 7", "x^2 + x - 6 = 0"],
  derivative: ["x^3", "sin(x)*cos(x)", "e^x * x^2"],
  integral: ["x^2", "sin(x)", "1/x"],
};

export const SYNTAX: [string, string][] = [
  ["Power", "x^2"],
  ["Multiply", "a*b"],
  ["Divide", "a/b"],
  ["Square root", "sqrt(x)"],
  ["Trig", "sin(x)"],
  ["Natural log", "log(x)"],
  ["Euler's number", "e"],
  ["Pi", "pi"],
  ["Absolute", "abs(x)"],
];

export function needsVariable(operation: Operation): boolean {
  return operation === "solve" || operation === "derivative" || operation === "integral";
}

function equationToPolynomial(expression: string): string {
  const split = expression.indexOf("=");
  if (split === -1) return expression;
  return `(${expression.slice(0, split)}) - (${expression.slice(split + 1)})`;
}

type CasResult = { text: (format: string) => string; toString: () => string };

type Cas = {
  factor: (expression: string) => CasResult;
  integrate: (expression: string, variable: string) => CasResult;
  solve: (expression: string, variable: string) => CasResult;
  clearVars: () => void;
};

type Engines = {
  math: typeof import("mathjs");
  cas: Cas;
};

let engines: Promise<Engines> | null = null;

function loadEngines(): Promise<Engines> {
  engines ??= Promise.all([import("mathjs"), import("nerdamer")]).then(([math, casModule]) => {
    const candidate = casModule as unknown as { default?: Cas } & Cas;
    const cas = candidate.default ?? candidate;
    return { math, cas };
  });
  return engines;
}

function splitSolutions(value: string): string[] {
  const inner = value.trim().replace(/^[\[{]/, "").replace(/[\]}]$/, "");
  if (!inner) return [];
  return inner
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export async function computeAlgebra(
  operation: Operation,
  expression: string,
  variable: string,
): Promise<string> {
  const { math, cas } = await loadEngines();
  const polynomial = equationToPolynomial(expression);

  switch (operation) {
    case "simplify":
      try {
        return math.simplify(math.rationalize(expression)).toString();
      } catch {
        return math.simplify(expression).toString();
      }
    case "expand":
      return math.rationalize(expression).toString();
    case "solve": {
      try {
        const solutions = splitSolutions(cas.solve(polynomial, variable).toString());
        if (!solutions.length) return "No solutions";
        return solutions.map((solution) => `${variable} = ${solution}`).join("\n");
      } finally {
        cas.clearVars();
      }
    }
    case "derivative":
      return math.derivative(expression, variable).toString();
    case "factor":
      try {
        return cas.factor(polynomial).text("fractions");
      } finally {
        cas.clearVars();
      }
    case "integral":
      try {
        return `${cas.integrate(polynomial, variable).text("fractions")} + C`;
      } finally {
        cas.clearVars();
      }
  }
}
