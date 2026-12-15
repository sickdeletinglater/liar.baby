"use client";

import { useMemo, useState } from "react";
import { Note, Stats } from "@/components/ui";
import { emojiGroups, searchEmoji } from "@/lib/text/emoji";
import { copyText } from "@/lib/utils";

type GroupFilter = "All" | string;

export default function EmojiPicker() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<GroupFilter>("All");
  const [copied, setCopied] = useState("");

  const results = useMemo(() => {
    const found = searchEmoji(query);
    return group === "All" ? found : found.filter((item) => item.c === group);
  }, [query, group]);

  const filters: GroupFilter[] = ["All", ...emojiGroups.map((item) => item.c)];

  async function pick(emoji: string) {
    if (await copyText(emoji)) {
      setCopied(emoji);
      window.setTimeout(() => setCopied((current) => (current === emoji ? "" : current)), 1400);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">Find an emoji</span>
        <span className="text-[11px] text-muted">
          click an emoji to copy it · {results.length} shown
        </span>
      </div>

      <input
        className="field mt-2 w-full text-sm"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search a name or a word, such as heart, fire or sad"
        aria-label="Search emoji"
        spellCheck={false}
      />

      <div className="mt-3 flex flex-wrap gap-1.5">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={group === item}
            onClick={() => setGroup(item)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              group === item
                ? "border-accent/60 bg-accent/15 text-ink"
                : "border-line bg-bg text-muted hover:text-ink"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="mt-4 h-[22rem] overflow-y-auto rounded-xl border border-line bg-bg p-2">
        {results.length ? (
          <div className="grid grid-cols-6 gap-1 sm:grid-cols-10 md:grid-cols-12">
            {results.map((item) => (
              <button
                key={`${item.c}-${item.e}-${item.n}`}
                type="button"
                onClick={() => pick(item.e)}
                title={`${item.n} · ${item.k}`}
                aria-label={`Copy ${item.n}`}
                className="flex aspect-square items-center justify-center rounded-lg text-2xl leading-none transition-colors hover:bg-accent/15 focus:bg-accent/15 focus:outline-none"
              >
                {item.e}
              </button>
            ))}
          </div>
        ) : (
          <p className="p-4 text-sm text-muted">No emoji match that search.</p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "group", value: group },
            { label: "results", value: String(results.length) },
            { label: "total", value: String(emojiGroups.reduce((sum, item) => sum + item.items.length, 0)) },
          ]}
        />
        <span className="min-h-5 text-sm text-ink" aria-live="polite">
          {copied ? `Copied ${copied}` : ""}
        </span>
      </div>

      <div className="mt-3">
        <Note>
          Hover an emoji to read its name. Skin tone variants are not included, so the emoji is
          copied in its default form.
        </Note>
      </div>
    </div>
  );
}
