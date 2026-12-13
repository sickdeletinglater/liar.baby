export const presets = [
  { name: "Tight", multiplier: 1.2 },
  { name: "Normal", multiplier: 1.5 },
  { name: "Relaxed", multiplier: 1.75 },
  { name: "Loose", multiplier: 2 },
  { name: "Custom", multiplier: 1.5 },
] as const;

export const customIndex = presets.length - 1;
export const normalIndex = 1;
export const sizeRange = { min: 1, max: 200 } as const;
export const ratioRange = { min: 0.8, max: 3 } as const;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function formatNumber(value: number, digits = 4): string {
  return Number(value.toFixed(digits)).toString();
}

export function activeMultiplier(selected: number, custom: number): number {
  return selected === customIndex ? custom : (presets[selected]?.multiplier ?? custom);
}

export function presetFor(multiplier: number): number {
  const index = presets.findIndex(
    (preset, i) =>
      i !== customIndex && Math.abs(preset.multiplier - multiplier) < 0.0005,
  );
  return index === -1 ? customIndex : index;
}

export function resultLines(size: number, multiplier: number) {
  const lineHeight = size * multiplier;
  const leading = lineHeight - size;
  return [
    { label: "Line height", value: `${formatNumber(lineHeight)}px` },
    { label: "Leading", value: `${formatNumber(leading)}px` },
    { label: "CSS", value: `line-height: ${formatNumber(multiplier)};` },
    { label: "SwiftUI", value: `.lineSpacing(${formatNumber(leading)})` },
  ];
}
