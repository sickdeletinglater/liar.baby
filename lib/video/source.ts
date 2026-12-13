import { useEffect, useRef, useState } from "react";

export type VideoSource = { name: string; size: number; url: string };
export type VideoMeta = { duration: number; width: number; height: number };

export function useVideoSource() {
  const [source, setSource] = useState<VideoSource | null>(null);
  const [meta, setMeta] = useState<VideoMeta | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const url = useRef("");

  useEffect(
    () => () => {
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );

  function clear() {
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    setSource(null);
    setMeta(null);
  }

  function load(files: File[]) {
    const file = files[0];
    if (!file) return;
    if (url.current) URL.revokeObjectURL(url.current);
    const next = URL.createObjectURL(file);
    url.current = next;
    setSource({ name: file.name, size: file.size, url: next });
    setMeta(null);
  }

  function readMeta(video: HTMLVideoElement): number {
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    setMeta({ duration, width: video.videoWidth, height: video.videoHeight });
    return duration;
  }

  return { source, meta, videoRef, load, clear, readMeta };
}
