"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Segmented, Stats } from "@/components/ui";

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "at",
  "be",
  "by",
  "for",
  "from",
  "in",
  "is",
  "it",
  "of",
  "on",
  "or",
  "that",
  "the",
  "this",
  "to",
  "with",
]);

type Separator = "-" | "_";

function slugify(
  input: string,
  separator: Separator,
  lower: boolean,
  stripAccents: boolean,
  dropSmall: boolean,
  maxLength: number,
): string {
  let value = input;
  if (stripAccents) value = value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  value = value.replace(/['’`]/g, "");

  const words = value.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const kept = dropSmall
    ? words.filter((word) => !STOP_WORDS.has(word.toLowerCase()))
    : words;
  const finalWords = kept.length ? kept : words;

  let slug = finalWords.join(separator);
  if (lower) slug = slug.toLowerCase();

  const limit = clampLength(maxLength);
  if (slug.length > limit) {
    const cut = slug.slice(0, limit);
    const lastBreak = cut.lastIndexOf(separator);
    slug = lastBreak > 0 ? cut.slice(0, lastBreak) : cut;
  }

  return slug;
}

function clampLength(value: number): number {
  if (!Number.isFinite(value)) return 60;
  return Math.min(200, Math.max(4, Math.round(value)));
}

export default function SlugGenerator() {
  const [text, setText] = useState("10 tips for a faster laptop and a longer battery");
  const [separator, setSeparator] = useState<Separator>("-");
  const [lower, setLower] = useState(true);
  const [stripAccents, setStripAccents] = useState(true);
  const [dropSmall, setDropSmall] = useState(false);
  const [maxLength, setMaxLength] = useState(60);

  const slug = useMemo(
    () => slugify(text, separator, lower, stripAccents, dropSmall, maxLength),
    [text, separator, lower, stripAccents, dropSmall, maxLength],
  );

  return (
    <div className="card p-5 sm:p-6">
      <Field label="Your text" hint={`${text.length} characters`}>
        <textarea
          className="field min-h-28 resize-y leading-relaxed"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="10 tips for a faster laptop"
          spellCheck={false}
        />
      </Field>

      <div className="mt-4 flex flex-wrap items-end gap-4">
        <Field label="Separator">
          <Segmented<Separator>
            label="Separator"
            value={separator}
            onChange={setSeparator}
            options={[
              { value: "-", label: "dash" },
              { value: "_", label: "underscore" },
            ]}
          />
        </Field>

        <Field label="Longest slug" className="w-28">
          <input
            type="number"
            className="field"
            min={4}
            max={200}
            value={maxLength}
            onChange={(event) => setMaxLength(Number(event.target.value))}
          />
        </Field>

        <div className="flex flex-wrap gap-x-5 gap-y-2 pb-3">
          <Check label="Lower case" checked={lower} onChange={setLower} />
          <Check label="Strip accents" checked={stripAccents} onChange={setStripAccents} />
          <Check label="Drop small words" checked={dropSmall} onChange={setDropSmall} />
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-line bg-sunken px-3.5 py-3">
        <code className="block break-all font-mono text-sm text-ink">
          {slug || "nothing yet"}
        </code>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "before", value: String(text.length) },
            { label: "after", value: String(slug.length) },
          ]}
        />
        <CopyButton value={slug} label="Copy slug" />
      </div>
    </div>
  );
}
