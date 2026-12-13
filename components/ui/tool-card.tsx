import Link from "next/link";
import { categories, type Tool } from "@/lib/tools";
import { displayName, displayTagline } from "@/lib/utils";

export function ToolCard({ tool, index = 0 }: { tool: Tool; index?: number }) {
  const kind = categories.find((item) => item.id === tool.category)?.label ?? "tools";

  return (
    <Link
      href={`/tools/${tool.slug}`}
      style={{ animationDelay: `${Math.min(index, 9) * 28}ms` }}
      className="clay clay-lift card-in group relative flex h-full flex-col overflow-hidden rounded-[20px] p-4"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-12 h-24 w-24 rounded-full bg-[var(--color-accent)] opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-[0.14]"
      />

      <div className="relative flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-sunken)] px-2.5 py-1 text-[11px] font-medium text-muted shadow-[inset_0_1px_2px_var(--clay-shade)]">
          {kind}
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-[var(--color-panel)] text-muted transition-colors duration-200 group-hover:border-[var(--color-accent)] group-hover:text-[var(--color-accent-2)]">
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            aria-hidden
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
          >
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </span>
      </div>

      <h3 className="relative mt-3 text-[17px] font-semibold leading-snug text-ink">
        {displayName(tool.name)}
      </h3>
      <p className="relative mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted">
        {displayTagline(tool.tagline)}
      </p>
    </Link>
  );
}
