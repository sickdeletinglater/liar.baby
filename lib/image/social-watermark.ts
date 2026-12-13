export type Size = { width: number; height: number };
export type Rect = Size & { x: number; y: number };

export type Position =
  | "tl"
  | "tc"
  | "tr"
  | "ml"
  | "mc"
  | "mr"
  | "bl"
  | "bc"
  | "br"
  | "random";

export type BlendMode = "normal" | "multiply" | "screen" | "overlay";

export type Stamp = CanvasImageSource & Size;

export type WatermarkSpec = {
  kind: "text" | "image";
  text: string;
  fontSize: number;
  colour: string;
  stamp?: Stamp;
  scale: number;
  opacity: number;
  padding: number;
  position: Position;
  random: { x: number; y: number };
  tiling: boolean;
  blend: BlendMode;
};

export const positions: Position[] = [
  "tl",
  "tc",
  "tr",
  "ml",
  "mc",
  "mr",
  "bl",
  "bc",
  "br",
];

export const positionLabels: Record<Position, string> = {
  tl: "Top left",
  tc: "Top centre",
  tr: "Top right",
  ml: "Middle left",
  mc: "Middle centre",
  mr: "Middle right",
  bl: "Bottom left",
  bc: "Bottom centre",
  br: "Bottom right",
  random: "Random",
};

export const blends: { id: BlendMode; name: string }[] = [
  { id: "normal", name: "Normal" },
  { id: "multiply", name: "Multiply" },
  { id: "screen", name: "Screen" },
  { id: "overlay", name: "Overlay" },
];

const composite: Record<BlendMode, GlobalCompositeOperation> = {
  normal: "source-over",
  multiply: "multiply",
  screen: "screen",
  overlay: "overlay",
};

export function unitOf({ width, height }: Size): number {
  return Math.max(1, Math.max(width, height) / 3072);
}

export function place(
  base: Size,
  mark: Size,
  position: Position,
  padding: number,
  random: { x: number; y: number },
): Rect {
  const { width, height } = mark;
  const padX = (base.width * padding) / 100;
  const padY = (base.height * padding) / 100;
  if (position === "random") {
    return {
      x: padX + random.x * Math.max(0, base.width - width - padX * 2),
      y: padY + random.y * Math.max(0, base.height - height - padY * 2),
      width,
      height,
    };
  }
  const [row, col] = position;
  const x =
    col === "l"
      ? padX
      : col === "c"
        ? (base.width - width) / 2
        : base.width - width - padX;
  const y =
    row === "t"
      ? padY
      : row === "m"
        ? (base.height - height) / 2
        : base.height - height - padY;
  return { x, y, width, height };
}

type Mark = Size & {
  draw: (context: CanvasRenderingContext2D, x: number, y: number) => void;
};

function markOf(
  context: CanvasRenderingContext2D,
  spec: WatermarkSpec,
  source: Size,
  out: Size,
): Mark | undefined {
  if (spec.kind === "image") {
    if (!spec.stamp) return undefined;
    const width = (out.width * spec.scale) / 100;
    const height = (spec.stamp.height / spec.stamp.width) * width;
    return {
      width,
      height,
      draw: (target, x, y) => target.drawImage(spec.stamp!, x, y, width, height),
    };
  }
  if (!spec.text.trim()) return undefined;
  const px = spec.fontSize * unitOf(source) * (out.width / source.width);
  context.font = `700 ${Math.max(1, px)}px system-ui, sans-serif`;
  context.fillStyle = spec.colour;
  const metrics = context.measureText(spec.text);
  const ascent = metrics.fontBoundingBoxAscent;
  return {
    width: metrics.width,
    height: ascent + metrics.fontBoundingBoxDescent,
    draw: (target, x, y) => {
      target.font = `700 ${Math.max(1, px)}px system-ui, sans-serif`;
      target.fillStyle = spec.colour;
      target.fillText(spec.text, x, y + ascent);
    },
  };
}

function tile(
  context: CanvasRenderingContext2D,
  out: Size,
  mark: Mark,
  gap: number,
): void {
  const across = mark.width + gap;
  const down = mark.height + gap;
  context.translate(out.width / 2, out.height / 2);
  context.rotate(-Math.PI / 6);
  context.translate(-out.width, -out.height);
  for (let y = 0; y < out.height * 3; y += down) {
    for (let x = 0; x < out.width * 3; x += across) {
      mark.draw(context, x, y);
    }
  }
}

export function paint(
  target: CanvasRenderingContext2D,
  base: CanvasImageSource,
  source: Size,
  out: Size,
  spec: WatermarkSpec,
): void {
  target.globalAlpha = 1;
  target.globalCompositeOperation = "source-over";
  target.clearRect(0, 0, out.width, out.height);
  target.drawImage(base, 0, 0, out.width, out.height);

  const layer = document.createElement("canvas");
  layer.width = out.width;
  layer.height = out.height;
  const context = layer.getContext("2d");
  if (!context) return;
  const mark = markOf(context, spec, source, out);
  if (!mark || mark.width <= 0 || mark.height <= 0) return;

  if (spec.tiling) {
    const gap = 60 * unitOf(source) * (out.width / source.width);
    tile(context, out, mark, gap);
  } else {
    const at = place(out, mark, spec.position, spec.padding, spec.random);
    mark.draw(context, at.x, at.y);
  }

  target.globalAlpha = Math.min(1, Math.max(0, spec.opacity));
  target.globalCompositeOperation = composite[spec.blend];
  target.drawImage(layer, 0, 0);
  target.globalAlpha = 1;
  target.globalCompositeOperation = "source-over";
}

export function hasMark(spec: WatermarkSpec): boolean {
  return spec.kind === "image" ? Boolean(spec.stamp) : spec.text.trim().length > 0;
}

export const fileName = (stem: string): string =>
  `${stem || "image"}-watermarked.png`;
