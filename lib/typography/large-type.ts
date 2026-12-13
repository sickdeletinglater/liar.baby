export type LargeTheme = {
  name: string;
  text: string;
  background: string;
};

export const largeThemes: LargeTheme[] = [
  { name: "Default", text: "#f5f2fb", background: "#07050c" },
  { name: "Paper", text: "#121212", background: "#ffffff" },
  { name: "Night", text: "#f5f5f5", background: "#000000" },
  { name: "Sign", text: "#ffd10a", background: "#000000" },
  { name: "Terminal", text: "#3dff6b", background: "#050f08" },
];

export type LargeTypeOptions = {
  text: string;
  textColor: string;
  background: string;
  size: number;
  padding: number;
  align: "left" | "center" | "right";
  uppercase: boolean;
};

const FONT_STACK =
  'ui-monospace, "SFMono-Regular", "SF Mono", Menlo, Consolas, monospace';

function wrap(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [""];
  const lines: string[] = [];
  let line = words[0]!;
  for (const word of words.slice(1)) {
    const candidate = `${line} ${word}`;
    if (context.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  lines.push(line);
  return lines;
}

function fits(
  context: CanvasRenderingContext2D,
  lines: string[],
  size: number,
  width: number,
  height: number,
): boolean {
  const lineHeight = size * 1.05;
  return (
    lines.length * lineHeight <= height &&
    lines.every((line) => context.measureText(line).width <= width)
  );
}

export function drawLargeType(
  canvas: HTMLCanvasElement,
  options: LargeTypeOptions,
): void {
  canvas.width = 1200;
  canvas.height = 800;
  const context = canvas.getContext("2d");
  if (!context) return;

  const text = options.uppercase ? options.text.toUpperCase() : options.text;
  const padding = options.padding;
  const width = canvas.width - padding * 2;
  const height = canvas.height - padding * 2;
  context.fillStyle = options.background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = options.textColor;
  context.textBaseline = "middle";
  context.textAlign = options.align;
  context.font = `700 100px ${FONT_STACK}`;

  let size = options.size;
  if (size <= 0) {
    let low = 8;
    let high = 560;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      context.font = `700 ${middle}px ${FONT_STACK}`;
      const lines = wrap(context, text, width);
      if (fits(context, lines, middle, width, height)) low = middle;
      else high = middle - 1;
    }
    size = low;
  }

  context.font = `700 ${size}px ${FONT_STACK}`;
  const lines = wrap(context, text, width);
  const lineHeight = size * 1.05;
  const total = lines.length * lineHeight;
  const start = (canvas.height - total) / 2 + lineHeight / 2;
  const x =
    options.align === "left"
      ? padding
      : options.align === "right"
        ? canvas.width - padding
        : canvas.width / 2;

  lines.forEach((line, index) => {
    context.fillText(line, x, start + index * lineHeight);
  });
}
