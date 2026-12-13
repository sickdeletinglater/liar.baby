"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

function Chevron({ direction }: { direction: -1 | 1 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="h-3.5 w-3.5"
    >
      <path d={direction === -1 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
    </svg>
  );
}

/**
 * A one-line row of pills with a scroll button on each side. The buttons keep
 * their space when they are not needed, so the row does not jump.
 */
export function PillScroller({ children, className }: { children: ReactNode; className?: string }) {
  const row = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  const measure = useCallback(() => {
    const element = row.current;
    if (!element) return;
    setEdges({
      start: element.scrollLeft > 4,
      end: element.scrollLeft + element.clientWidth < element.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const element = row.current;
    if (!element) return;
    measure();
    element.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [measure]);

  function nudge(direction: -1 | 1) {
    const element = row.current;
    if (!element) return;
    element.scrollBy({
      left: direction * Math.max(220, element.clientWidth * 0.7),
      behavior: "smooth",
    });
  }

  const button =
    "grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-[var(--color-card)] text-muted transition-opacity hover:border-line-strong hover:text-ink";

  return (
    <div className={cn("flex min-w-0 items-center gap-1.5", className)}>
      <button
        type="button"
        onClick={() => nudge(-1)}
        aria-label="Scroll kinds left"
        className={cn(button, edges.start ? "opacity-100" : "pointer-events-none opacity-0")}
      >
        <Chevron direction={-1} />
      </button>

      <div ref={row} className="no-scrollbar flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 pb-0.5">
        {children}
      </div>

      <button
        type="button"
        onClick={() => nudge(1)}
        aria-label="Scroll kinds right"
        className={cn(button, edges.end ? "opacity-100" : "pointer-events-none opacity-0")}
      >
        <Chevron direction={1} />
      </button>
    </div>
  );
}
