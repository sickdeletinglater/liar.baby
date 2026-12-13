"use client";

import { useEffect, useRef, useState } from "react";
import { decodeImage } from "./canvas";

export type ImageSource = {
  name: string;
  size: number;
  width: number;
  height: number;
  url: string;
};

export function useImageSource() {
  const [source, setSource] = useState<ImageSource | null>(null);
  const [error, setError] = useState("");
  const bitmap = useRef<ImageBitmap | null>(null);
  const url = useRef("");

  useEffect(
    () => () => {
      bitmap.current?.close();
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );

  async function load(file: File): Promise<ImageBitmap | null> {
    try {
      const decoded = await decodeImage(file);
      bitmap.current?.close();
      bitmap.current = decoded;
      if (url.current) URL.revokeObjectURL(url.current);
      url.current = URL.createObjectURL(file);
      setSource({
        name: file.name,
        size: file.size,
        width: decoded.width,
        height: decoded.height,
        url: url.current,
      });
      setError("");
      return decoded;
    } catch {
      setError("This file could not be read as an image. Try a PNG, JPG or WebP file.");
      return null;
    }
  }

  function clear() {
    bitmap.current?.close();
    bitmap.current = null;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    setSource(null);
    setError("");
  }

  return { source, bitmap, error, setError, load, clear };
}
