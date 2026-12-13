import type { AudioFormat, AudioTags } from "./shared";
import { readFlac, writeFlac } from "./flac";
import { readMp3, writeMp3 } from "./mp3";
import { readWav, writeWav } from "./wav";

export type { AudioFormat, AudioTags, CoverImage } from "./shared";
export { readFlac, readMp3, readWav, writeFlac, writeMp3, writeWav };

export function readAudio(format: AudioFormat, bytes: Uint8Array): AudioTags {
  if (format === "mp3") return readMp3(bytes);
  if (format === "flac") return readFlac(bytes);
  return readWav(bytes);
}

export function writeAudio(format: AudioFormat, bytes: Uint8Array, tags: AudioTags): Uint8Array {
  if (format === "mp3") return writeMp3(bytes, tags);
  if (format === "flac") return writeFlac(bytes, tags);
  return writeWav(bytes, tags);
}
