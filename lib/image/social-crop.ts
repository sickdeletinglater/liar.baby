export type Size = { width: number; height: number };
export type Point = { x: number; y: number };
export type Rect = Size & Point;

export type CropRatio = {
  name: string;
  label: string;
  width: number;
  height: number;
};

export type CropPlatform = {
  id: string;
  name: string;
  ratios: CropRatio[];
};

const ratio = (label: string, width: number, height: number): CropRatio => ({
  name: label,
  label,
  width,
  height,
});

export const platforms: CropPlatform[] = [
  {
    id: "instagram",
    name: "Instagram",
    ratios: [
      ratio("Square", 1, 1),
      ratio("Portrait", 4, 5),
      ratio("Landscape", 1.91, 1),
      ratio("Story", 9, 16),
    ],
  },
  {
    id: "facebook",
    name: "Facebook",
    ratios: [ratio("Post", 1.91, 1), ratio("Story", 9, 16)],
  },
  {
    id: "x",
    name: "X",
    ratios: [ratio("Post", 16, 9)],
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    ratios: [ratio("Post", 1.91, 1)],
  },
  {
    id: "tiktok",
    name: "TikTok",
    ratios: [ratio("Portrait", 9, 16), ratio("Square", 1, 1)],
  },
  {
    id: "youtube",
    name: "YouTube",
    ratios: [ratio("Thumbnail", 16, 9), ratio("Shorts", 9, 16)],
  },
  {
    id: "threads",
    name: "Threads",
    ratios: [ratio("Square", 1, 1), ratio("Portrait", 4, 5)],
  },
];

export const instagram = platforms[0];

export const widest = (aspect: number, size: Size): number =>
  Math.min(size.width, size.height * aspect);

export function cropRect(
  aspect: number,
  size: Size,
  centre: Point,
  fraction = 1,
): Rect {
  if (!(size.width > 0 && size.height > 0 && aspect > 0)) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }
  const share = Math.min(Math.max(fraction, 0.05), 1);
  const width = Math.max(1, Math.round(widest(aspect, size) * share));
  const height = Math.max(1, Math.round(Math.min(size.height, width / aspect)));
  const place = (middle: number, side: number, room: number) =>
    Math.min(Math.max(Math.round(middle - side / 2), 0), room - side);
  return {
    x: place(centre.x, width, size.width),
    y: place(centre.y, height, size.height),
    width,
    height,
  };
}

export const middle = ({ x, y, width, height }: Rect): Point => ({
  x: x + width / 2,
  y: y + height / 2,
});

export const safePart = (value: string): string =>
  value
    .trim()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "crop";

export const fileName = (
  stem: string,
  platform: CropPlatform,
  ratioValue: CropRatio,
): string => `${stem}-${platform.id}-${safePart(ratioValue.label)}.png`;
