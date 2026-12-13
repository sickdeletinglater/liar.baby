export type PlaceholderFormat = "png" | "svg";

export type PlaceholderSpec = {
  width: number;
  height: number;
  background: string;
  foreground: string;
  text: string;
};

export const PLACEHOLDER_PRESETS = [
  { label: "HD", width: 1920, height: 1080 },
  { label: "Square", width: 1000, height: 1000 },
  { label: "Banner", width: 1200, height: 400 },
  { label: "Thumb", width: 300, height: 200 },
  { label: "Social", width: 1200, height: 630 },
  { label: "Avatar", width: 400, height: 400 },
] as const;

export const MAX_PLACEHOLDER = 4096;

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function placeholderLabel(text: string, width: number, height: number): string {
  return text || `${width} × ${height}`;
}

export function placeholderSvg(spec: PlaceholderSpec): string {
  const { width, height, background, foreground } = spec;
  const fontSize = Math.min(width, height) / 8;
  const label = escapeXml(placeholderLabel(spec.text, width, height));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect fill="${escapeXml(background)}" width="${width}" height="${height}"/>
  <text fill="${escapeXml(foreground)}" font-family="ui-monospace, monospace" font-size="${fontSize}" font-weight="bold" x="50%" y="50%" text-anchor="middle" dominant-baseline="middle">${label}</text>
</svg>`;
}

export function drawPlaceholder(canvas: HTMLCanvasElement, spec: PlaceholderSpec): void {
  const { width, height } = spec;
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.fillStyle = spec.background;
  context.fillRect(0, 0, width, height);
  context.fillStyle = spec.foreground;
  context.font = `bold ${Math.min(width, height) / 8}px ui-monospace, monospace`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(placeholderLabel(spec.text, width, height), width / 2, height / 2, width * 0.9);
}

export function aspect(width: number, height: number): string {
  if (width <= 0 || height <= 0) return "—";
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(width, height);
  const w = width / divisor;
  const h = height / divisor;
  return Math.max(w, h) <= 64 ? `${w}:${h}` : `${(width / height).toFixed(2)}:1`;
}

export function placeholderName(spec: PlaceholderSpec): string {
  return `placeholder-${spec.width}x${spec.height}`;
}
