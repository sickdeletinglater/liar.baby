export interface Cue {
  start: number;
  end: number;
  text: string;
}

export type SubtitleFormat = "srt" | "vtt";

const TIMESTAMP = /^(?:(\d+):)?(\d{1,2}):(\d{1,2})[.,](\d{1,3})$/;

export function parseTimestamp(value: string): number | null {
  const match = TIMESTAMP.exec(value.trim());
  if (!match) return null;
  const [, hours, minutes, seconds, milliseconds] = match;
  return (
    Number(hours ?? 0) * 3_600_000 +
    Number(minutes) * 60_000 +
    Number(seconds) * 1000 +
    Number(milliseconds!.padEnd(3, "0"))
  );
}

function pad(value: number, width: number): string {
  return String(value).padStart(width, "0");
}

export function formatTimestamp(milliseconds: number, separator: "," | "."): string {
  const total = Math.max(0, Math.round(milliseconds));
  const hours = Math.floor(total / 3_600_000);
  const minutes = Math.floor(total / 60_000) % 60;
  const seconds = Math.floor(total / 1000) % 60;
  return `${pad(hours, 2)}:${pad(minutes, 2)}:${pad(seconds, 2)}${separator}${pad(total % 1000, 3)}`;
}

export function detectFormat(text: string): SubtitleFormat | null {
  const trimmed = text.trimStart();
  if (trimmed.startsWith("WEBVTT")) return "vtt";
  return trimmed.includes("-->") ? "srt" : null;
}

export function parseSubtitles(text: string): Cue[] {
  const blocks = text.replace(/\r\n?/g, "\n").split(/\n{2,}/);
  const cues: Cue[] = [];

  for (const block of blocks) {
    const lines = block.split("\n");
    const timingIndex = lines.findIndex((line) => line.includes("-->"));
    if (timingIndex < 0) continue;

    const [startRaw, rest] = lines[timingIndex]!.split("-->");
    const endRaw = rest?.trim().split(/\s+/)[0];
    const start = parseTimestamp(startRaw ?? "");
    const end = parseTimestamp(endRaw ?? "");
    if (start === null || end === null) continue;

    const body = lines.slice(timingIndex + 1).join("\n").trim();
    cues.push({ start, end, text: body });
  }

  return cues;
}

export function writeSrt(cues: Cue[]): string {
  return `${cues
    .map(
      (cue, index) =>
        `${index + 1}\n${formatTimestamp(cue.start, ",")} --> ${formatTimestamp(cue.end, ",")}\n${cue.text}`,
    )
    .join("\n\n")}\n`;
}

export interface VttOptions {
  kind?: string;
  language?: string;
}

export function writeVtt(cues: Cue[], options: VttOptions = {}): string {
  let header = "WEBVTT";
  if (options.kind?.trim()) header += `\nKind: ${options.kind.trim()}`;
  if (options.language?.trim()) header += `\nLanguage: ${options.language.trim()}`;

  return `${header}\n\n${cues
    .map(
      (cue) =>
        `${formatTimestamp(cue.start, ".")} --> ${formatTimestamp(cue.end, ".")}\n${cue.text}`,
    )
    .join("\n\n")}\n`;
}

export function shiftCues(cues: Cue[], deltaMilliseconds: number): Cue[] {
  return cues.map((cue) => {
    const start = Math.max(0, cue.start + deltaMilliseconds);
    return {
      ...cue,
      start,
      end: Math.max(start, cue.end + deltaMilliseconds),
    };
  });
}

export function scaleCues(cues: Cue[], factor: number): Cue[] {
  return cues.map((cue) => ({
    ...cue,
    start: Math.round(cue.start * factor),
    end: Math.round(cue.end * factor),
  }));
}
