"use client";

import { normaliseHex } from "@/lib/colour/core";
import { cn } from "@/lib/utils";

export function ColourInput({
  label,
  value,
  onChange,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <input
        type="color"
        className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-line bg-bg p-1"
        value={normaliseHex(value)}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
      />
      <input
        className="field flex-1 font-mono text-xs"
        value={value}
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
        aria-label={`${label} hex value`}
      />
    </div>
  );
}
