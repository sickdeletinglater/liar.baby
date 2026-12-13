export type Rotation = 0 | 90 | 180 | 270;

export type Crop = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

export type EditOptions = {
  brightness: number;
  contrast: number;
  saturation: number;
  rotation: Rotation;
  crop: Crop;
};

export function renderEditor(
  source: ImageBitmap,
  options: EditOptions,
  maxEdge = Infinity,
): HTMLCanvasElement {
  const left = Math.min(45, Math.max(0, options.crop.left));
  const right = Math.min(45, Math.max(0, options.crop.right));
  const top = Math.min(45, Math.max(0, options.crop.top));
  const bottom = Math.min(45, Math.max(0, options.crop.bottom));
  const safeLeft = Math.min(left, 95 - right);
  const safeRight = Math.min(right, 95 - safeLeft);
  const safeTop = Math.min(top, 95 - bottom);
  const safeBottom = Math.min(bottom, 95 - safeTop);

  const sx = (source.width * safeLeft) / 100;
  const sy = (source.height * safeTop) / 100;
  const cropWidth = Math.max(1, source.width - sx - (source.width * safeRight) / 100);
  const cropHeight = Math.max(1, source.height - sy - (source.height * safeBottom) / 100);
  const scale = Math.min(1, maxEdge / Math.max(cropWidth, cropHeight));
  const drawWidth = Math.max(1, Math.round(cropWidth * scale));
  const drawHeight = Math.max(1, Math.round(cropHeight * scale));
  const turned = options.rotation === 90 || options.rotation === 270;

  const canvas = document.createElement("canvas");
  canvas.width = turned ? drawHeight : drawWidth;
  canvas.height = turned ? drawWidth : drawHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");

  context.imageSmoothingQuality = "high";
  context.filter = `brightness(${100 + options.brightness}%) contrast(${100 + options.contrast}%) saturate(${100 + options.saturation}%)`;
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate((options.rotation * Math.PI) / 180);
  context.drawImage(
    source,
    sx,
    sy,
    cropWidth,
    cropHeight,
    -drawWidth / 2,
    -drawHeight / 2,
    drawWidth,
    drawHeight,
  );
  return canvas;
}
