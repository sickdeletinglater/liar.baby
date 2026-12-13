import { downloadBlob, downloadText } from "@/lib/utils";

export function downloadQrCanvas(canvas: HTMLCanvasElement | null, name: string): void {
  if (!canvas) return;
  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, name);
  }, "image/png");
}

export function downloadQrSvg(svg: SVGSVGElement | null, name: string): void {
  if (!svg) return;
  const source = new XMLSerializer().serializeToString(svg);
  downloadText(`<?xml version="1.0" encoding="UTF-8"?>\n${source}`, name, "image/svg+xml");
}
