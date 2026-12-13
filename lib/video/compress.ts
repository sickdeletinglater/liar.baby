export const VIDEO_QUALITY = [
  { id: "small", label: "Small file", bitrate: 800_000 },
  { id: "balanced", label: "Balanced", bitrate: 1_500_000 },
  { id: "high", label: "High quality", bitrate: 3_000_000 },
] as const;

export type VideoQuality = (typeof VIDEO_QUALITY)[number]["id"];

export function even(value: number): number {
  return Math.max(2, Math.round(value / 2) * 2);
}

export function targetSize(
  width: number,
  height: number,
  cap: number,
): { width: number; height: number } {
  const short = Math.min(width, height);
  const scale = cap > 0 && short > cap ? cap / short : 1;
  return { width: even(width * scale), height: even(height * scale) };
}

export function pickMime(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const types = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4",
  ];
  return types.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

export function extensionFor(mime: string): string {
  return mime.includes("mp4") ? "mp4" : "webm";
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.round(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
