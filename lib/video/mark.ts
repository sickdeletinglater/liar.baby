export type MarkAnchor = "tl" | "tc" | "tr" | "ml" | "mc" | "mr" | "bl" | "bc" | "br";

export type MarkFrame = { x: number; y: number; width: number; height: number };

export type MarkSpec = {
  kind: "text" | "image";
  text: string;
  colour: string;
  /** Text: per cent of the frame height. Image: per cent of the frame width. */
  size: number;
  /** 0 to 1. */
  opacity: number;
  /** Per cent of the frame width. */
  margin: number;
  /** Degrees. */
  rotation: number;
  anchor: MarkAnchor;
  stamp?: ImageBitmap | null;
};

export const markAnchors: MarkAnchor[] = ["tl", "tc", "tr", "ml", "mc", "mr", "bl", "bc", "br"];

export const anchorLabels: Record<MarkAnchor, string> = {
  tl: "Top left",
  tc: "Top centre",
  tr: "Top right",
  ml: "Middle left",
  mc: "Centre",
  mr: "Middle right",
  bl: "Bottom left",
  bc: "Bottom centre",
  br: "Bottom right",
};

export function hasMark(spec: MarkSpec): boolean {
  if (spec.opacity <= 0) return false;
  return spec.kind === "text" ? spec.text.trim().length > 0 : Boolean(spec.stamp);
}

function fontFor(height: number): string {
  return `600 ${Math.max(8, height)}px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`;
}

export function drawMark(
  context: CanvasRenderingContext2D,
  frame: MarkFrame,
  spec: MarkSpec,
): void {
  if (frame.width <= 0 || frame.height <= 0) return;
  if (!hasMark(spec)) return;

  const text = spec.text.trim();
  let width = 0;
  let height = 0;

  if (spec.kind === "text") {
    const fontPx = Math.max(8, (frame.height * Math.max(1, spec.size)) / 100);
    context.save();
    context.font = fontFor(fontPx);
    const metrics = context.measureText(text);
    context.restore();
    width = Math.max(1, metrics.width);
    height = fontPx * 1.15;
  } else {
    const stamp = spec.stamp;
    if (!stamp) return;
    width = Math.max(1, (frame.width * Math.max(1, spec.size)) / 100);
    height = Math.max(1, width * (stamp.height / Math.max(1, stamp.width)));
  }

  const maxWidth = frame.width * 0.95;
  if (width > maxWidth) {
    height *= maxWidth / width;
    width = maxWidth;
  }
  const maxHeight = frame.height * 0.95;
  if (height > maxHeight) {
    width *= maxHeight / height;
    height = maxHeight;
  }

  const margin = Math.max(0, (frame.width * Math.max(0, spec.margin)) / 100);
  const left = frame.x + margin;
  const right = frame.x + frame.width - margin - width;
  const top = frame.y + margin;
  const bottom = frame.y + frame.height - margin - height;

  const column = spec.anchor[1];
  const row = spec.anchor[0];
  const x =
    column === "l" ? left : column === "r" ? right : frame.x + (frame.width - width) / 2;
  const y = row === "t" ? top : row === "b" ? bottom : frame.y + (frame.height - height) / 2;

  context.save();
  context.globalAlpha = Math.max(0, Math.min(1, spec.opacity));
  context.translate(x + width / 2, y + height / 2);
  context.rotate((spec.rotation * Math.PI) / 180);
  if (spec.kind === "text") {
    context.font = fontFor(height / 1.15);
    context.fillStyle = spec.colour;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 0, 0);
  } else if (spec.stamp) {
    context.drawImage(spec.stamp, -width / 2, -height / 2, width, height);
  }
  context.restore();
}

/** Draw a video frame into the whole box, keeping its ratio and filling the rest with black. */
export function drawFrameContain(
  context: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  width: number,
  height: number,
): void {
  const sourceWidth = Math.max(1, video.videoWidth || width);
  const sourceHeight = Math.max(1, video.videoHeight || height);
  const scale = Math.min(width / sourceWidth, height / sourceHeight);
  const drawWidth = sourceWidth * scale;
  const drawHeight = sourceHeight * scale;
  context.fillStyle = "#000000";
  context.fillRect(0, 0, width, height);
  context.drawImage(
    video,
    (width - drawWidth) / 2,
    (height - drawHeight) / 2,
    drawWidth,
    drawHeight,
  );
}
