"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Stats } from "@/components/ui";
import { CHEATSHEET, type CheatSheetItem } from "@/lib/dev/tailwind";

type Entry = CheatSheetItem & { category: string };

const ALL: Entry[] = CHEATSHEET.flatMap((category) =>
  category.items.map((item) => ({ ...item, category: category.name })),
);
const CATEGORY_NAMES = CHEATSHEET.map((category) => category.name);

export default function TailwindCheatsheet() {
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = useMemo(() => {
    const needle = term.trim().toLowerCase();
    return ALL.filter((item) => {
      const inCategory = category === "All" || item.category === category;
      const hit =
        !needle ||
        [item.class, item.css, item.example ?? ""].join(" ").toLowerCase().includes(needle);
      return inCategory && hit;
    });
  }, [term, category]);

  const grouped = useMemo(() => {
    const groups = new Map<string, Entry[]>();
    for (const item of filtered) {
      const items = groups.get(item.category) ?? [];
      items.push(item);
      groups.set(item.category, items);
    }
    return [...groups.entries()];
  }, [filtered]);

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
        <Field label="Search classes" hint="class, CSS or example">
          <input
            type="search"
            className="field"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Try flex, gap or text-sm"
            aria-label="Search Tailwind classes"
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
        <Field label="Category">
          <select
            className="field"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter Tailwind category"
          >
            <option value="All">All categories</option>
            {CATEGORY_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "shown", value: String(filtered.length) },
            { label: "total", value: String(ALL.length) },
            { label: "categories", value: String(CATEGORY_NAMES.length) },
          ]}
        />
      </div>

      {grouped.length ? (
        <div className="mt-5 space-y-6">
          {grouped.map(([name, items]) => (
            <section key={name}>
              <h2 className="label">{name}</h2>
              <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line">
                {items.map((item) => (
                  <li key={`${name}-${item.class}`} className="flex items-start gap-3 px-4 py-2.5">
                    <div className="min-w-0 flex-1">
                      <code className="break-all font-mono text-xs text-accent-2">{item.class}</code>
                      <p className="mt-0.5 break-words font-mono text-[10px] leading-relaxed text-muted">
                        {item.css}
                      </p>
                      {item.example ? (
                        <p className="mt-1 text-[11px] text-ink/70">
                          Example: <code className="font-mono">{item.example}</code>
                        </p>
                      ) : null}
                    </div>
                    <CopyButton
                      value={item.class}
                      label="Copy"
                      className="shrink-0 px-2 py-0.5 text-[11px]"
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="mt-6 rounded-xl border border-line bg-bg px-4 py-5 text-sm text-muted">
          No class matches “{term.trim()}”.
        </p>
      )}

    </div>
  );
}
