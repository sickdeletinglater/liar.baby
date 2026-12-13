"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import { categories, type ToolCategory, type ToolSummary } from "@/lib/tools";
import { cn, displayName, displayTagline } from "@/lib/utils";

export type SearchTool = ToolSummary;

const quickSlugs = [
  "background-remover",
  "image-compressor",
  "pdf-compressor",
  "base64",
  "json-formatter",
  "qr-code",
];

function categoryLabel(id: ToolCategory): string {
  return categories.find((item) => item.id === id)?.label ?? "tools";
}

function matchTools(tools: SearchTool[], term: string): SearchTool[] {
  if (!term) return [];
  return tools.filter((tool) =>
    [tool.name, tool.tagline, categoryLabel(tool.category)].join(" ").toLowerCase().includes(term),
  );
}

export function ToolSearch({
  tools,
  variant = "dock",
  autoFocus = false,
  onNavigate,
  onClose,
}: {
  tools: SearchTool[];
  variant?: "dock" | "palette";
  autoFocus?: boolean;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const router = useRouter();
  const id = useId();
  const listId = `${id}-results`;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  const term = query.trim().toLowerCase();
  const matched = useMemo(() => matchTools(tools, term), [term, tools]);
  const quick = useMemo(
    () => quickSlugs.map((slug) => tools.find((tool) => tool.slug === slug)).filter(Boolean) as SearchTool[],
    [tools],
  );
  const results = term ? matched : variant === "palette" ? quick : [];
  const show = variant === "palette" ? true : open && term.length > 0;

  useEffect(() => {
    setActive(0);
  }, [term, variant]);

  useEffect(() => {
    list.current
      ?.querySelector<HTMLElement>('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [active, show]);

  useEffect(() => {
    if (variant !== "dock") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      const field = input.current;
      if (!field || field.offsetParent === null) return;
      event.preventDefault();
      field.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [variant]);

  useEffect(() => {
    if (variant !== "dock" || !show) return;
    const onDown = (event: PointerEvent) => {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [show, variant]);

  function update(value: string) {
    setQuery(value);
    setOpen(value.trim().length > 0);
  }

  function go(tool: SearchTool) {
    setOpen(false);
    onNavigate?.();
    router.push(`/tools/${tool.slug}`);
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      if (query) {
        update("");
        return;
      }
      setOpen(false);
      if (onClose) onClose();
      else event.currentTarget.blur();
      return;
    }

    if (!show || !results.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => Math.min(value + 1, results.length - 1));
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => Math.max(value - 1, 0));
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const tool = results[active];
      if (tool) go(tool);
    }
  }

  const palette = variant === "palette";

  const rows = results.length ? (
    <ul
      ref={list}
      id={listId}
      role="listbox"
      aria-label="Matching tools"
      className={cn("thin-scroll overflow-y-auto", palette ? "max-h-[46dvh] px-1" : "p-1.5")}
      style={palette ? undefined : { maxHeight: "min(20rem, 52dvh)" }}
    >
      {results.map((tool, index) => (
        <li key={tool.slug} id={`${id}-${tool.slug}`} role="option" aria-selected={index === active}>
          <Link
            href={`/tools/${tool.slug}`}
            onMouseEnter={() => setActive(index)}
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
            className={cn(
              "flex items-center gap-3 rounded-2xl transition-colors",
              palette ? "px-3 py-2.5" : "px-2.5 py-2",
              index === active ? "bg-[var(--color-hover)]" : "hover:bg-[var(--color-hover)]",
            )}
          >
            <span className="min-w-0 flex-1">
              <span
                className={cn(
                  "block truncate font-medium text-ink",
                  palette ? "text-[14.5px]" : "text-[13.5px]",
                )}
              >
                {displayName(tool.name)}
              </span>
              <span
                className={cn(
                  "mt-0.5 block truncate text-muted",
                  palette ? "text-[12.5px]" : "text-[11.5px]",
                )}
              >
                {displayTagline(tool.tagline)}
              </span>
            </span>
            <span className="hidden shrink-0 rounded-full bg-[var(--color-panel)] px-2 py-1 text-[11px] text-muted sm:block">
              {categoryLabel(tool.category)}
            </span>
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              aria-hidden
              className="h-3.5 w-3.5 shrink-0 text-muted"
            >
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </Link>
        </li>
      ))}
    </ul>
  ) : (
    <div className="px-3 py-6 text-center">
      <p className="text-[13.5px] font-medium text-ink">No tools match “{query.trim()}”.</p>
      <p className="mt-1 text-[12.5px] text-muted">Try a format, a file type, or a kind of work.</p>
      <button
        type="button"
        onClick={() => {
          update("");
          input.current?.focus();
        }}
        className="btn mt-3 min-h-9 rounded-xl px-3 text-[12.5px]"
      >
        Clear search
      </button>
    </div>
  );

  if (palette) {
    return (
      <div className="w-full">
        <div className="flex items-center gap-3 px-4 pb-2 pt-3">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            aria-hidden
            className="h-5 w-5 shrink-0 text-muted"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={input}
            type="search"
            role="combobox"
            aria-label="Search tools"
            aria-expanded
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              results[active] ? `${id}-${results[active].slug}` : undefined
            }
            autoComplete="off"
            spellCheck={false}
            autoFocus={autoFocus}
            value={query}
            onChange={(event) => update(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={`Search ${tools.length} tools`}
            className="w-full bg-transparent text-[17px] font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted/70"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                update("");
                input.current?.focus();
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-[var(--color-hover)] hover:text-ink"
            >
              ×
            </button>
          ) : (
            <kbd className="hidden shrink-0 rounded-lg border border-line bg-[var(--color-panel)] px-2 py-1 text-[11px] text-muted sm:block">
              esc
            </kbd>
          )}
        </div>

        {!term ? (
          <>
            <div className="flex flex-wrap gap-1.5 px-4 pb-1">
              {categories.map((item) => (
                <Link
                  key={item.id}
                  href={`/tools?kind=${item.id}`}
                  onClick={() => onNavigate?.()}
                  className="rounded-full border border-line bg-[var(--color-panel)] px-2.5 py-1 text-[12px] font-medium text-muted transition-colors hover:border-[var(--color-line-strong)] hover:text-ink"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <p className="px-4 pb-1 pt-3 text-[12px] text-muted">Popular tools</p>
          </>
        ) : (
          <p className="px-4 pb-1 pt-2 text-[12px] text-muted">
            {matched.length} {matched.length === 1 ? "result" : "results"}
          </p>
        )}

        {rows}

        <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-1 text-[11.5px] text-muted">
          <span>↑↓ to move · enter to open · esc to close</span>
          <span className="hidden sm:block">{tools.length} tools</span>
        </div>
      </div>
    );
  }

  return (
    <div ref={wrap} className="relative w-full">
      <div className="clay-inset flex h-14 items-center gap-3 rounded-[18px] px-4 transition-shadow focus-within:border-[var(--color-accent)] focus-within:shadow-[0_0_0_3px_var(--accent-ring)]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          aria-hidden
          className="h-[18px] w-[18px] shrink-0 text-muted"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>

        <input
          ref={input}
          type="search"
          role="combobox"
          aria-label="Search tools"
          aria-expanded={show}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={show && results[active] ? `${id}-${results[active].slug}` : undefined}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => update(event.target.value)}
          onFocus={() => setOpen(term.length > 0)}
          onKeyDown={onKeyDown}
          placeholder="Search tools, formats, jobs"
          className="h-full w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-muted/75"
        />

        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              update("");
              setOpen(false);
              input.current?.focus();
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-[var(--color-hover)] hover:text-ink"
          >
            ×
          </button>
        ) : (
          <kbd className="hidden shrink-0 rounded-lg border border-line bg-[var(--color-panel)] px-2 py-1 text-[11px] text-muted sm:block">
            /
          </kbd>
        )}
      </div>

      {show ? (
        <div className="glass pop-in absolute left-0 right-0 top-[calc(100%+10px)] z-30 rounded-[22px] p-1.5">
          <div className="flex items-center justify-between px-2.5 pb-1 pt-1.5 text-[11.5px] text-muted">
            <span>
              {matched.length} {matched.length === 1 ? "tool" : "tools"}
            </span>
            <span className="hidden sm:block">enter to open</span>
          </div>
          {rows}
        </div>
      ) : null}
    </div>
  );
}
