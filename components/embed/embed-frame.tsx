"use client";

import { useEffect } from "react";

export function EmbedFrame() {
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;

    let frame = 0;
    const post = () => {
      frame = 0;
      const height = Math.ceil(main.getBoundingClientRect().height);
      if (height > 0) window.parent.postMessage({ type: "liar-embed-height", height }, "*");
    };
    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(post);
    };

    post();
    const observer = new ResizeObserver(schedule);
    observer.observe(main);

    return () => {
      observer.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
