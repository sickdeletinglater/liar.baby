"use client";

import { useEffect, useRef } from "react";
import { ToolSearch, type SearchTool } from "@/components/ui/tool-search";

export function CommandPalette({
  open,
  onClose,
  tools,
}: {
  open: boolean;
  onClose: () => void;
  tools: SearchTool[];
}) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        // The search field clears its query first and marks the event handled.
        if (event.defaultPrevented) return;
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const nodes = panel.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
      );
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center px-3 pt-[9dvh] sm:pt-[12dvh]"
      role="dialog"
      aria-modal="true"
      aria-label="Search tools"
    >
      <button
        type="button"
        aria-label="Close search"
        onClick={onClose}
        className="fade-in absolute inset-0 cursor-default bg-[rgba(14,15,17,0.42)] backdrop-blur-[6px]"
      />
      <div
        ref={panel}
        className="glass pop-in relative w-full max-w-[640px] self-start rounded-[26px]"
      >
        <ToolSearch
          tools={tools}
          variant="palette"
          autoFocus
          onNavigate={onClose}
          onClose={onClose}
        />
      </div>
    </div>
  );
}
