export type MaskShape = "circle" | "rounded" | "diamond" | "heart" | "star" | "triangle";

export const MASK_SHAPES: { value: MaskShape; label: string }[] = [
  { value: "circle", label: "Circle" },
  { value: "rounded", label: "Rounded" },
  { value: "diamond", label: "Diamond" },
  { value: "heart", label: "Heart" },
  { value: "star", label: "Star" },
  { value: "triangle", label: "Triangle" },
];

export function drawMaskShape(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  shape: MaskShape,
  zoom: number,
  offsetX: number,
  offsetY: number,
): void {
  const size = Math.min(width, height) * zoom;
  const radius = size / 2;
  const cx = width / 2 + (offsetX / 100) * (width / 2);
  const cy = height / 2 + (offsetY / 100) * (height / 2);

  context.beginPath();

  if (shape === "circle") {
    context.arc(cx, cy, radius, 0, Math.PI * 2);
  } else if (shape === "rounded") {
    context.roundRect(
      cx - radius,
      cy - radius,
      size,
      size,
      Math.max(0, size * 0.2),
    );
  } else if (shape === "diamond") {
    context.moveTo(cx, cy - radius);
    context.lineTo(cx + radius, cy);
    context.lineTo(cx, cy + radius);
    context.lineTo(cx - radius, cy);
  } else if (shape === "heart") {
    context.moveTo(cx, cy + radius * 0.72);
    context.bezierCurveTo(
      cx - radius * 1.22,
      cy - radius * 0.12,
      cx - radius * 0.58,
      cy - radius * 1.02,
      cx,
      cy - radius * 0.34,
    );
    context.bezierCurveTo(
      cx + radius * 0.58,
      cy - radius * 1.02,
      cx + radius * 1.22,
      cy - radius * 0.12,
      cx,
      cy + radius * 0.72,
    );
  } else if (shape === "star") {
    const points = 5;
    for (let point = 0; point < points * 2; point += 1) {
      const angle = -Math.PI / 2 + (point / (points * 2)) * Math.PI * 2;
      const distance = point % 2 === 0 ? radius : radius * 0.44;
      const x = cx + Math.cos(angle) * distance;
      const y = cy + Math.sin(angle) * distance;
      if (point === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
  } else {
    context.moveTo(cx, cy - radius);
    context.lineTo(cx + radius * 0.94, cy + radius * 0.8);
    context.lineTo(cx - radius * 0.94, cy + radius * 0.8);
  }

  context.closePath();
}
