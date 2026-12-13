export type CardSize = { id: string; label: string; width: number; height: number };

export const CARD_SIZES: CardSize[] = [
  { id: "square", label: "Square · 1080 × 1080", width: 1080, height: 1080 },
  { id: "portrait", label: "Portrait · 1080 × 1350", width: 1080, height: 1350 },
  { id: "landscape", label: "Landscape · 1600 × 900", width: 1600, height: 900 },
  { id: "story", label: "Story · 1080 × 1920", width: 1080, height: 1920 },
];

export function wrapLines(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push("");
      continue;
    }
    let line = words[0];
    for (const word of words.slice(1)) {
      const next = `${line} ${word}`;
      if (context.measureText(next).width <= maxWidth) line = next;
      else {
        lines.push(line);
        line = word;
      }
    }
    lines.push(line);
  }
  return lines;
}

export function drawCover(
  context: CanvasRenderingContext2D,
  image: ImageBitmap,
  width: number,
  height: number,
): void {
  const scale = Math.max(width / image.width, height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  context.drawImage(
    image,
    (width - drawWidth) / 2,
    (height - drawHeight) / 2,
    drawWidth,
    drawHeight,
  );
}

export function isLight(hex: string): boolean {
  const value = hex.replace("#", "");
  if (value.length !== 6) return false;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

export type QuoteOptions = {
  text: string;
  author: string;
  width: number;
  height: number;
  background: "solid" | "gradient" | "image";
  colour: string;
  colourTwo: string;
  image: ImageBitmap | null;
  scale: number;
};

export function drawQuoteCard(canvas: HTMLCanvasElement, options: QuoteOptions): void {
  canvas.width = options.width;
  canvas.height = options.height;
  const context = canvas.getContext("2d");
  if (!context) return;

  let light = true;
  if (options.background === "image" && options.image) {
    drawCover(context, options.image, options.width, options.height);
    context.fillStyle = "rgba(0, 0, 0, 0.42)";
    context.fillRect(0, 0, options.width, options.height);
    light = false;
  } else if (options.background === "gradient") {
    const gradient = context.createLinearGradient(0, 0, options.width, options.height);
    gradient.addColorStop(0, options.colour);
    gradient.addColorStop(1, options.colourTwo);
    context.fillStyle = gradient;
    context.fillRect(0, 0, options.width, options.height);
    light = isLight(options.colour) && isLight(options.colourTwo);
  } else {
    context.fillStyle = options.colour;
    context.fillRect(0, 0, options.width, options.height);
    light = isLight(options.colour);
  }

  const padding = Math.round(Math.min(options.width, options.height) * 0.1);
  const maxWidth = options.width - padding * 2;
  const authorSize = Math.round(Math.min(options.width, options.height) * 0.035);
  const authorSpace = options.author.trim() ? authorSize * 2.2 : 0;
  const maxHeight = options.height - padding * 2 - authorSpace;
  const family = 'Georgia, "Times New Roman", serif';
  const maxSize = Math.round(Math.min(options.width, options.height) * 0.1 * options.scale);

  let size = maxSize;
  let lines: string[] = [];
  do {
    context.font = `600 ${size}px ${family}`;
    lines = wrapLines(context, options.text.trim() || "Your quote", maxWidth);
    if (lines.length * size * 1.25 <= maxHeight || size <= 28) break;
    size -= 4;
  } while (size > 28);

  context.fillStyle = light ? "#141414" : "#f7f7f5";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `600 ${size}px ${family}`;
  const blockHeight = lines.length * size * 1.25;
  const startY = (options.height - authorSpace - blockHeight) / 2 + size * 0.62;
  lines.forEach((line, index) => {
    context.fillText(line, options.width / 2, startY + index * size * 1.25);
  });

  if (options.author.trim()) {
    context.font = `400 ${authorSize}px ${family}`;
    context.globalAlpha = 0.8;
    context.fillText(`— ${options.author.trim()}`, options.width / 2, options.height - padding);
    context.globalAlpha = 1;
  }
}

export type MemeOptions = {
  image: ImageBitmap;
  top: string;
  bottom: string;
  scale: number;
  uppercase: boolean;
};

export function drawMeme(canvas: HTMLCanvasElement, options: MemeOptions): void {
  canvas.width = options.image.width;
  canvas.height = options.image.height;
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;

  ctx.drawImage(options.image, 0, 0, canvas.width, canvas.height);

  const transform = (value: string) => (options.uppercase ? value.toUpperCase() : value);
  const family = 'Impact, "Arial Black", "Arial Bold", sans-serif';
  const maxWidth = canvas.width * 0.92;
  const base = canvas.width * 0.105 * options.scale;

  function draw(text: string, fromTop: boolean) {
    const content = transform(text).trim();
    if (!content) return;
    let size = base;
    let lines: string[] = [];
    do {
      ctx.font = `${size}px ${family}`;
      lines = wrapLines(ctx, content, maxWidth);
      if (lines.length * size * 1.05 <= canvas.height * 0.45 || size <= 16) break;
      size -= Math.max(2, Math.round(base * 0.05));
    } while (size > 16);

    ctx.font = `${size}px ${family}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.lineWidth = Math.max(3, size / 7);
    ctx.strokeStyle = "#000000";
    ctx.fillStyle = "#ffffff";
    ctx.lineJoin = "round";

    const offset = canvas.height * 0.025;
    const lineHeight = size * 1.05;
    lines.forEach((line, index) => {
      const y = fromTop
        ? offset + index * lineHeight
        : canvas.height - offset - (lines.length - index) * lineHeight;
      ctx.strokeText(line, canvas.width / 2, y, maxWidth);
      ctx.fillText(line, canvas.width / 2, y, maxWidth);
    });
  }

  draw(options.top, true);
  draw(options.bottom, false);
}
