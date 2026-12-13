"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ToolCard } from "@/components/ui/tool-card";
import { categories, type Tool, type ToolCategory } from "@/lib/tools";

function isKind(value: string | null): value is ToolCategory {
  return categories.some((item) => item.id === value);
}

export function ToolsBrowser({ tools }: { tools: Tool[] }) {
  const params = useSearchParams();
  const kindParam = params.get("kind");
  const [kind, setKind] = useState<ToolCategory | null>(isKind(kindParam) ? kindParam : null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setKind(isKind(kindParam) ? kindParam : null);
  }, [kindParam]);

  const counts = useMemo(() => {
    const map = new Map<ToolCategory, number>();
    for (const tool of tools) map.set(tool.category, (map.get(tool.category) ?? 0) + 1);
    return map;
  }, [tools]);

  const term = query.trim().toLowerCase();
  const shown = useMemo(
    () =>
      tools.filter((tool) => {
        if (kind && tool.category !== kind) return false;
        if (!term) return true;
        const label = categories.find((item) => item.id === tool.category)?.label ?? "";
        return [tool.name, tool.tagline, label].join(" ").toLowerCase().includes(term);
      }),
    [kind, term, tools],
  );

  const filtered = Boolean(kind || term);

  function reset() {
    setKind(null);
    setQuery("");
  }

  return (
    <section aria-labelledby="browse" className="mt-4">
      <h2 id="browse" className="sr-only">
        Browse tools
      </h2>

      <div className="glass sticky top-[5.5rem] z-30 rounded-[24px] p-2.5">
        <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center">
          <div className="clay-inset flex h-12 w-full items-center gap-2.5 rounded-2xl px-3 transition-shadow focus-within:shadow-[0_0_0_3px_var(--accent-ring)] xl:max-w-[320px]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              aria-hidden
              className="h-[17px] w-[17px] shrink-0 text-muted"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter by name or format"
              aria-label="Filter tools"
              autoComplete="off"
              spellCheck={false}
              className="h-full w-full min-w-0 bg-transparent text-[14px] text-ink outline-none placeholder:text-muted/75"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear filter"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-[var(--color-panel)] hover:text-ink"
              >
                ×
              </button>
            ) : null}
          </div>

          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
            <button
              type="button"
              className="pill shrink-0 px-3.5"
              aria-pressed={!kind}
              onClick={() => setKind(null)}
            >
              All
              <span className="pill-count">{tools.length}</span>
            </button>
            {categories.map((item) => (
              <button
                key={item.id}
                type="button"
                className="pill shrink-0 px-3.5"
                aria-pressed={kind === item.id}
                onClick={() => setKind(kind === item.id ? null : item.id)}
              >
                {item.label}
                <span className="pill-count">{counts.get(item.id) ?? 0}</span>
              </button>
            ))}
          </div>

        </div>
      </div>

      {filtered ? (
        <div className="mt-3 flex justify-end px-1">
          <button
            type="button"
            onClick={reset}
            className="text-[12.5px] font-medium text-[var(--color-accent-2)]"
          >
            Clear filters
          </button>
        </div>
      ) : null}

      {shown.length ? (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 min-[1500px]:grid-cols-4">
          {shown.map((tool, index) => (
            <ToolCard key={`${kind ?? "all"}-${term}-${tool.slug}`} tool={tool} index={index} />
          ))}
        </div>
      ) : (
        <div className="clay mt-3 rounded-[24px] px-5 py-12 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-sunken)] text-muted shadow-[inset_0_2px_4px_var(--clay-shade)]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              aria-hidden
              className="h-5 w-5"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
          <p className="mt-3 text-[15px] font-semibold text-ink">
            {term ? `Nothing matches “${query.trim()}”` : "This kind is empty"}
          </p>
          <p className="mt-1 text-[13px] text-muted">
            Check the spelling, or try a broader word like pdf or image.
          </p>
          <button type="button" onClick={reset} className="btn mt-4 text-[13px]">
            Clear filters
          </button>
        </div>
      )}

      {filtered && shown.length ? (
        <div className="mt-4 flex justify-center">
          <button type="button" onClick={reset} className="btn text-[13px]">
            Clear filters
          </button>
        </div>
      ) : null}
    </section>
  );
}
