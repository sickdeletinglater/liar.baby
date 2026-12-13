"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Note, Stats } from "@/components/ui";

type Flags = {
  g: boolean;
  i: boolean;
  m: boolean;
  s: boolean;
  u: boolean;
};

type Match = {
  index: number;
  text: string;
  groups: (string | undefined)[];
  named: [string, string | undefined][];
};

const SAMPLE_PATTERN = String.raw`\b[\w.+-]+@[\w-]+\.[\w.]+\b`;
const SAMPLE_TEXT = `ada@example.com
Grace: grace@navy.mil
support@liar.baby`;
const MAX_MATCHES = 500;

const blank = (value: string | undefined) =>
  value === undefined ? "—" : value === "" ? "(empty)" : value;

export default function RegexTester() {
  const [pattern, setPattern] = useState(SAMPLE_PATTERN);
  const [flags, setFlags] = useState<Flags>({ g: true, i: true, m: false, s: false, u: false });
  const [text, setText] = useState(SAMPLE_TEXT);

  const flagString = (["g", "i", "m", "s", "u"] as const)
    .filter((flag) => flags[flag])
    .join("");

  const result = useMemo(() => {
    if (!pattern) {
      return { error: "", matches: [] as Match[], limited: false };
    }

    try {
      const regex = new RegExp(pattern, flagString);
      const found: RegExpExecArray[] = [];

      if (regex.global) {
        for (const match of text.matchAll(regex)) {
          found.push(match);
          if (found.length >= MAX_MATCHES) break;
        }
      } else {
        const match = regex.exec(text);
        if (match) found.push(match);
      }

      return {
        error: "",
        matches: found.map((match) => ({
          index: match.index,
          text: match[0],
          groups: match.slice(1),
          named: Object.entries(match.groups ?? {}),
        })),
        limited: found.length >= MAX_MATCHES,
      };
    } catch (cause) {
      return {
        error: cause instanceof Error ? cause.message : "This pattern is not valid.",
        matches: [] as Match[],
        limited: false,
      };
    }
  }, [flagString, pattern, text]);

  const groupCount = result.matches.reduce((total, match) => total + match.groups.length, 0);

  const copyValue = result.matches
    .map((match, index) => {
      const groups = match.groups.map((group) => blank(group)).join(", ");
      const named = match.named.map(([name, value]) => `${name}=${blank(value)}`).join(", ");
      return [
        `${index + 1}. [${match.index}] ${JSON.stringify(match.text)}`,
        match.groups.length ? `groups: ${groups}` : "",
        named ? `named: ${named}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
    })
    .join("\n");

  function toggle(key: keyof Flags, value: boolean) {
    setFlags((current) => ({ ...current, [key]: value }));
  }

  function loadSample() {
    setPattern(SAMPLE_PATTERN);
    setFlags({ g: true, i: true, m: false, s: false, u: false });
    setText(SAMPLE_TEXT);
  }

  function clear() {
    setPattern("");
    setFlags({ g: true, i: false, m: false, s: false, u: false });
    setText("");
  }

  return (
    <div className="card p-5 sm:p-6">
      <Field label="Pattern">
        <div className="flex h-11 items-center gap-2 rounded-xl border border-accent/20 bg-bg px-3 transition-colors focus-within:border-accent/60 focus-within:ring-2 focus-within:ring-accent/20">
          <span className="font-mono text-sm text-muted">/</span>
          <input
            value={pattern}
            onChange={(event) => setPattern(event.target.value)}
            aria-label="Regular expression pattern"
            spellCheck={false}
            autoComplete="off"
            placeholder={String.raw`\bword\b`}
            className="h-full min-w-0 flex-1 bg-transparent font-mono text-sm text-ink outline-none placeholder:text-muted/60"
          />
          <span className="shrink-0 font-mono text-[11px] text-muted">/{flagString}</span>
        </div>
      </Field>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <span className="label">Flags</span>
        {(["g", "i", "m", "s", "u"] as const).map((flag) => (
          <Check
            key={flag}
            label={flag}
            checked={flags[flag]}
            onChange={(value) => toggle(flag, value)}
          />
        ))}
      </div>

      <div className="mt-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="label">Test text</span>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-ghost px-2 py-1 text-[11px]"
              onClick={loadSample}
            >
              Sample
            </button>
            <button type="button" className="btn btn-ghost px-2 py-1 text-[11px]" onClick={clear}>
              Clear
            </button>
          </div>
        </div>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label="Text to test"
          spellCheck={false}
          placeholder="Paste text here. Matches update as you type."
          className="field min-h-48 resize-y font-mono text-xs leading-relaxed"
        />
      </div>

      <div className="mt-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="label">Matches</span>
          <CopyButton value={copyValue} label="Copy" />
        </div>

        {result.error ? <Note>{result.error}</Note> : null}

        {!result.error && !pattern ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-5 text-sm text-muted">
            Type a pattern to see matches.
          </p>
        ) : null}

        {!result.error && pattern && !result.matches.length ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-5 text-sm text-muted">
            No matches in this text.
          </p>
        ) : null}

        {result.matches.length ? (
          <ul className="max-h-[28rem] space-y-2 overflow-auto pr-1">
            {result.matches.map((match, index) => (
              <li
                key={`${match.index}-${index}`}
                className="rounded-xl border border-line bg-bg/60 p-3"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    Match {index + 1}
                  </span>
                  <span className="font-mono text-[10px] text-muted">index {match.index}</span>
                </div>
                <p className="mt-1 break-all font-mono text-sm leading-relaxed text-ink">
                  {match.text || "(empty match)"}
                </p>
                {match.groups.length ? (
                  <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    {match.groups.map((group, groupIndex) => (
                      <div key={groupIndex} className="flex items-baseline gap-1.5">
                        <dt className="font-mono text-[10px] text-muted">group {groupIndex + 1}</dt>
                        <dd className="break-all font-mono text-[11px] text-ink/80">
                          {blank(group)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {match.named.length ? (
                  <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    {match.named.map(([name, value]) => (
                      <div key={name} className="flex items-baseline gap-1.5">
                        <dt className="font-mono text-[10px] text-muted">{name}</dt>
                        <dd className="break-all font-mono text-[11px] text-ink/80">
                          {blank(value)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}

        {result.limited ? (
          <p className="text-xs text-muted">Only the first {MAX_MATCHES} matches are shown.</p>
        ) : null}

        <Stats
          items={[
            {
              label: "matches",
              value: result.limited ? `${MAX_MATCHES}+` : String(result.matches.length),
            },
            { label: "groups", value: String(groupCount) },
          ]}
        />
      </div>
    </div>
  );
}
