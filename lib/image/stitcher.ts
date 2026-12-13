export type StitchMode = "row" | "column" | "grid";
export type StitchBackground = "transparent" | "white" | "dark";
export type StitchFit = "contain" | "cover";

export type StitchImage = {
  id: string;
  name: string;
  size: number;
  width: number;
  height: number;
  bitmap: ImageBitmap;
  url: string;
};

export type StitchOptions = {
  mode: StitchMode;
  columns: number;
  target: number;
  gap: number;
  padding: number;
  background: StitchBackground;
  fit: StitchFit;
};

export type StitchResult = {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
};

const MAX_EDGE = 12000;

function paintBackground(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  background: StitchBackground,
) {
  if (background === "transparent") return;
  context.fillStyle = background === "white" ? "#ffffff" : "#111111";
  context.fillRect(0, 0, width, height);
}

function gridCell(
  context: CanvasRenderingContext2D,
  image: StitchImage,
  x: number,
  y: number,
  width: number,
  height: number,
  fit: StitchFit,
) {
  const scale =
    fit === "cover"
      ? Math.max(width / image.width, height / image.height)
      : Math.min(width / image.width, height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  const drawX = x + (width - drawWidth) / 2;
  const drawY = y + (height - drawHeight) / 2;
  context.save();
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();
  context.drawImage(image.bitmap, drawX, drawY, drawWidth, drawHeight);
  context.restore();
}

export function stitchImages(
  images: StitchImage[],
  options: StitchOptions,
): StitchResult | null {
  if (!images.length) return null;

  const target = Math.max(80, Math.round(options.target));
  const gap = Math.max(0, Math.round(options.gap));
  const padding = Math.max(0, Math.round(options.padding));

  let width = 0;
  let height = 0;
  const positions: { image: StitchImage; x: number; y: number; width: number; height: number }[] = [];

  if (options.mode === "row") {
    let x = padding;
    for (const image of images) {
      const drawHeight = target;
      const drawWidth = Math.max(1, Math.round((image.width / image.height) * drawHeight));
      positions.push({ image, x, y: padding, width: drawWidth, height: drawHeight });
      x += drawWidth + gap;
    }
    width = x - gap + padding;
    height = target + padding * 2;
  } else if (options.mode === "column") {
    let y = padding;
    for (const image of images) {
      const drawWidth = target;
      const drawHeight = Math.max(1, Math.round((image.height / image.width) * drawWidth));
      positions.push({ image, x: padding, y, width: drawWidth, height: drawHeight });
      y += drawHeight + gap;
    }
    width = target + padding * 2;
    height = y - gap + padding;
  } else {
    const columns = Math.max(2, Math.min(6, Math.round(options.columns)));
    const cellWidth = target;
    const rows: { images: StitchImage[]; height: number }[] = [];

    for (let index = 0; index < images.length; index += columns) {
      const rowImages = images.slice(index, index + columns);
      const rowHeight = rowImages.reduce(
        (largest, image) => Math.max(largest, Math.max(1, Math.round((image.height / image.width) * cellWidth))),
        1,
      );
      rows.push({ images: rowImages, height: rowHeight });
    }

    let y = padding;
    for (const row of rows) {
      row.images.forEach((image, index) => {
        const x = padding + index * (cellWidth + gap);
        positions.push({ image, x, y, width: cellWidth, height: row.height });
      });
      y += row.height + gap;
    }

    width = columns * cellWidth + (columns - 1) * gap + padding * 2;
    height = rows.reduce((total, row) => total + row.height, 0) + (rows.length - 1) * gap + padding * 2;
  }

  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.scale(scale, scale);
  paintBackground(context, width, height, options.background);

  if (options.mode === "grid") {
    for (const position of positions) {
      gridCell(
        context,
        position.image,
        position.x,
        position.y,
        position.width,
        position.height,
        options.fit,
      );
    }
  } else {
    for (const position of positions) {
      context.drawImage(position.image.bitmap, position.x, position.y, position.width, position.height);
    }
  }

  return { canvas, width: canvas.width, height: canvas.height };
}
