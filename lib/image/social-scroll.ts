export type Size = { width: number; height: number };
export type Fill = "blur" | "solid";

export type ScrollGeometry = {
  width: number;
  height: number;
  tileWidth: number;
  count: number;
  scale: number;
  exact: boolean;
};

export function geometry(
  source: Size,
  ratio: number,
  maxHeight = 2000,
): ScrollGeometry {
  const height = Math.max(1, Math.round(Math.min(source.height, maxHeight)));
  const scale = height / source.height;
  const tileWidth = Math.max(1, Math.round(height * ratio));
  const scaledWidth = source.width * scale;
  const count = Math.max(1, Math.ceil(scaledWidth / tileWidth));
  return {
    width: Math.round(scaledWidth),
    height,
    tileWidth,
    count,
    scale,
    exact: Math.abs(count * tileWidth - scaledWidth) < 1,
  };
}

export function drawSlide(
  image: CanvasImageSource & Size,
  geo: ScrollGeometry,
  index: number,
  fill: Fill,
  colour: string,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = geo.tileWidth;
  canvas.height = geo.height;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  if (fill === "solid") {
    context.fillStyle = colour;
    context.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    const scale = Math.max(
      canvas.width / image.width,
      canvas.height / image.height,
    );
    const width = image.width * scale;
    const height = image.height * scale;
    context.filter = `blur(${Math.max(6, 24 * geo.scale)}px)`;
    context.drawImage(
      image,
      (canvas.width - width) / 2,
      (canvas.height - height) / 2,
      width,
      height,
    );
    context.filter = "none";
  }

  const sourceX = (index * geo.tileWidth) / geo.scale;
  const sourceWidth = geo.tileWidth / geo.scale;
  const start = Math.max(0, sourceX);
  const end = Math.min(image.width, sourceX + sourceWidth);
  const width = Math.max(0, end - start);
  if (width > 0) {
    context.drawImage(
      image,
      start,
      0,
      width,
      image.height,
      (start - sourceX) * geo.scale,
      0,
      width * geo.scale,
      geo.height,
    );
  }
  return canvas;
}

export const fileName = (stem: string, index: number): string =>
  `${stem}-scroll-${index + 1}.png`;
