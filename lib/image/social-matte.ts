export type Size = { width: number; height: number };
export type Rect = Size & { x: number; y: number };
export type MatteStyle = "blur" | "solid" | "gradient";

export type MatteSpec = {
  style: MatteStyle;
  width: number;
  ratioW: number;
  ratioH: number;
  padding: number;
  colour: string;
  colour2: string;
  angle: number;
};

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((part) => part + part)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const value = Number.parseInt(full, 16);
  if (!Number.isFinite(value)) return [136, 136, 136];
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function rgbCss([r, g, b]: [number, number, number]): string {
  return `rgb(${r}, ${g}, ${b})`;
}

export function shiftColour(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex).map((channel) =>
    Math.min(255, Math.max(0, channel + amount)),
  ) as [number, number, number];
  return `#${[r, g, b]
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;
}

export function heightOf(width: number, ratioW: number, ratioH: number): number {
  return Math.max(1, Math.round((width * ratioH) / ratioW));
}

function centred({ width, height }: Size, box: Size): Rect {
  return {
    x: (box.width - width) / 2,
    y: (box.height - height) / 2,
    width,
    height,
  };
}

export function fit(image: Size, box: Size, padding: number): Rect {
  if (image.width <= 0 || image.height <= 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }
  const scale = Math.max(
    0,
    Math.min(
      (box.width - padding * 2) / image.width,
      (box.height - padding * 2) / image.height,
    ),
  );
  return centred(
    { width: image.width * scale, height: image.height * scale },
    box,
  );
}

export function cover(image: Size, box: Size, by: number): Rect {
  if (image.width <= 0 || image.height <= 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }
  const scale =
    Math.max(box.width / image.width, box.height / image.height) * by;
  return centred(
    { width: image.width * scale, height: image.height * scale },
    box,
  );
}

export function gradientLine(
  { width, height }: Size,
  angle: number,
): { x0: number; y0: number; x1: number; y1: number } {
  const radians = (angle * Math.PI) / 180;
  const dx = Math.sin(radians);
  const dy = -Math.cos(radians);
  const half = (Math.abs(width * dx) + Math.abs(height * dy)) / 2;
  const [cx, cy] = [width / 2, height / 2];
  return {
    x0: cx - dx * half,
    y0: cy - dy * half,
    x1: cx + dx * half,
    y1: cy + dy * half,
  };
}

export function averageColour(image: CanvasImageSource & Size): string {
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 64 / Math.max(image.width, image.height));
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return "#888888";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
  let red = 0;
  let green = 0;
  let blue = 0;
  let count = 0;
  for (let index = 0; index < data.length; index += 4) {
    if (data[index + 3] < 16) continue;
    red += data[index];
    green += data[index + 1];
    blue += data[index + 2];
    count += 1;
  }
  if (!count) return "#888888";
  const byte = (value: number) =>
    Math.round(value / count)
      .toString(16)
      .padStart(2, "0");
  return `#${byte(red)}${byte(green)}${byte(blue)}`;
}

export function drawMatte(
  context: CanvasRenderingContext2D,
  image: CanvasImageSource & Size,
  spec: MatteSpec,
): Size {
  const box = {
    width: spec.width,
    height: heightOf(spec.width, spec.ratioW, spec.ratioH),
  };
  const pixels = { width: image.width, height: image.height };
  context.clearRect(0, 0, box.width, box.height);

  if (spec.style === "solid") {
    context.fillStyle = spec.colour;
    context.fillRect(0, 0, box.width, box.height);
  } else if (spec.style === "gradient") {
    const { x0, y0, x1, y1 } = gradientLine(box, spec.angle);
    const fill = context.createLinearGradient(x0, y0, x1, y1);
    fill.addColorStop(0, spec.colour);
    fill.addColorStop(1, spec.colour2);
    context.fillStyle = fill;
    context.fillRect(0, 0, box.width, box.height);
  } else {
    const back = cover(pixels, box, 1.2);
    context.filter = `blur(${Math.max(8, 50 * (box.width / 1080))}px)`;
    context.drawImage(image, back.x, back.y, back.width, back.height);
    context.filter = "none";
  }

  context.imageSmoothingQuality = "high";
  const photo = fit(pixels, box, spec.padding);
  if (photo.width > 0 && photo.height > 0) {
    context.drawImage(image, photo.x, photo.y, photo.width, photo.height);
  }
  return box;
}
