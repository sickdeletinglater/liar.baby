export type ScaleStep = {
  step: number;
  px: number;
  rem: number;
};

export const RATIOS = [
  { id: "1.067", label: "Minor second", value: 1.067 },
  { id: "1.125", label: "Major second", value: 1.125 },
  { id: "1.2", label: "Minor third", value: 1.2 },
  { id: "1.25", label: "Major third", value: 1.25 },
  { id: "1.333", label: "Perfect fourth", value: 1.333 },
  { id: "1.414", label: "Augmented fourth", value: 1.414 },
  { id: "1.5", label: "Perfect fifth", value: 1.5 },
  { id: "1.618", label: "Golden ratio", value: 1.618 },
  { id: "2", label: "Octave", value: 2 },
];

export function typeScale(base: number, ratio: number, min: number, max: number): ScaleStep[] {
  const steps: ScaleStep[] = [];
  for (let step = min; step <= max; step += 1) {
    const px = Number((base * ratio ** step).toFixed(2));
    steps.push({ step, px, rem: Number((px / 16).toFixed(3)) });
  }
  return steps;
}

export function scaleCss(steps: ScaleStep[]): string {
  const lines = steps.map((item) => `  --step-${item.step}: ${item.px}px;`);
  return `:root {\n${lines.join("\n")}\n}`;
}

export function scaleList(steps: ScaleStep[]): string {
  return steps.map((item) => `${item.px}px`).join(", ");
}
