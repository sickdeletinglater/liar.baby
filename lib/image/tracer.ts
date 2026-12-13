export const TRACER_PRESETS = [
  { id: "default", name: "Default" },
  { id: "posterized1", name: "Monoposto" },
  { id: "posterized2", name: "Saul's World" },
  { id: "posterized3", name: "Powders" },
  { id: "curvy", name: "Bouba" },
  { id: "sharp", name: "Kiki" },
  { id: "detailed", name: "Intricate" },
  { id: "smoothed", name: "Papered" },
  { id: "grayscale", name: "Mono" },
  { id: "artistic1", name: "Theories" },
  { id: "artistic2", name: "Dustbowl" },
  { id: "artistic3", name: "Warrant" },
  { id: "artistic4", name: "Sparkle" },
] as const;

export const TRACER_SCALES = [0.5, 1, 2, 3] as const;
export const TRACER_STROKES = [0, 0.5, 1, 2, 3] as const;

export type TraceSettings = {
  preset: string;
  colors: number;
  blur: number;
  stroke: number;
  scale: number;
};

export type TraceResult = {
  svg: string;
  paths: number;
  colors: number;
};

type TracerModule = {
  default?: {
    imagedataToSVG: (image: ImageData, options: Record<string, unknown>) => string;
    optionpresets: Record<string, Record<string, unknown>>;
  };
  imagedataToSVG?: (image: ImageData, options: Record<string, unknown>) => string;
  optionpresets?: Record<string, Record<string, unknown>>;
};

export async function traceImage(image: ImageData, settings: TraceSettings): Promise<TraceResult> {
  const imported = (await import("imagetracerjs")) as unknown as TracerModule;
  const tracer = imported.default ?? imported;
  if (!tracer.imagedataToSVG) throw new Error("The tracer could not be loaded.");

  const preset = tracer.optionpresets?.[settings.preset] ?? {};
  const options = {
    ...preset,
    numberofcolors: settings.colors,
    blurradius: settings.blur,
    strokewidth: settings.stroke,
    scale: settings.scale,
    ltres: Math.max(Number(preset.ltres ?? 1), 0.01),
    qtres: Math.max(Number(preset.qtres ?? 1), 0.01),
  };
  const svg = tracer.imagedataToSVG(image, options);
  const paths = (svg.match(/<path\b/g) ?? []).length;
  const fills = new Set(
    Array.from(svg.matchAll(/fill="(rgb\([^"]+\)|#[0-9a-fA-F]{3,8})"/g)).map((match) => match[1]),
  );

  return { svg, paths, colors: fills.size };
}
