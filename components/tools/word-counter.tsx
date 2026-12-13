"use client";

import { useMemo, useState } from "react";
import { CopyButton, Stats } from "@/components/ui";
import { downloadText } from "@/lib/utils";

type TextStats = {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingTime: string;
  speakingTime: string;
};

const READING_WPM = 200;
const SPEAKING_WPM = 150;
const edgePunctuation = /^\p{P}+|\p{P}+$/gu;

function pace(words: number, wordsPerMinute: number): string {
  const minutes = words / wordsPerMinute;
  return minutes < 1 ? `${Math.ceil(minutes * 60)} sec` : `${Math.ceil(minutes)} min`;
}

function countText(text: string): TextStats {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const sentences = trimmed
    ? trimmed.split(/[.!?]+/).filter((part) => part.trim().length > 0).length
    : 0;
  const paragraphs = trimmed
    ? trimmed.split(/\n\s*\n/).filter((part) => part.trim().length > 0).length
    : 0;

  return {
    words,
    characters: text.length,
    charactersNoSpaces: text.replace(/\s/g, "").length,
    sentences,
    paragraphs,
    lines: text ? text.split(/\n/).length : 0,
    readingTime: pace(words, READING_WPM),
    speakingTime: pace(words, SPEAKING_WPM),
  };
}

function topWords(text: string, limit: number): { word: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const raw of text.toLowerCase().split(/\s+/)) {
    const word = raw.replace(edgePunctuation, "");
    if ([...word].length < 3) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts]
    .sort(([a, countA], [b, countB]) => countB - countA || (a < b ? -1 : a > b ? 1 : 0))
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}

function reportText(stats: TextStats): string {
  return [
    `Words: ${stats.words}`,
    `Characters: ${stats.characters}`,
    `Characters (no spaces): ${stats.charactersNoSpaces}`,
    `Sentences: ${stats.sentences}`,
    `Paragraphs: ${stats.paragraphs}`,
    `Lines: ${stats.lines}`,
    `Reading time: ${stats.readingTime}`,
    `Speaking time: ${stats.speakingTime}`,
  ].join("\n");
}

export default function WordCounter() {
  const [text, setText] = useState("");
  const stats = countText(text);
  const words = useMemo(() => topWords(text, 8), [text]);
  const report = text ? reportText(stats) : "";

  const metrics = [
    { label: "Words", value: stats.words.toLocaleString() },
    { label: "Characters", value: stats.characters.toLocaleString() },
    { label: "No spaces", value: stats.charactersNoSpaces.toLocaleString() },
    { label: "Sentences", value: stats.sentences.toLocaleString() },
    { label: "Paragraphs", value: stats.paragraphs.toLocaleString() },
    { label: "Lines", value: stats.lines.toLocaleString() },
  ];

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">Your text</span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => setText("")}
            disabled={!text}
          >
            Clear
          </button>
          <button
            type="button"
            className="btn px-2 py-1 text-[11px]"
            onClick={() => downloadText(report, "word-count.txt")}
            disabled={!text}
          >
            Download
          </button>
          <CopyButton value={report} label="Copy" className="px-2 py-1 text-[11px]" />
        </div>
      </div>

      <textarea
        className="field mt-3 min-h-64 w-full resize-y text-sm leading-relaxed"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Paste or type your text here."
        aria-label="Text to count"
        spellCheck={false}
      />

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded-xl border border-line bg-bg p-3">
            <p className="label">{metric.label}</p>
            <p className="mt-1 font-mono text-lg text-ink">{metric.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "reading", value: stats.readingTime },
            { label: "speaking", value: stats.speakingTime },
          ]}
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          {stats.words} {stats.words === 1 ? "word" : "words"}
        </span>
      </div>

      <div className="mt-6 border-t border-line pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="label">Top words</span>
          <span className="text-[11px] text-muted">3+ letters</span>
        </div>
        {words.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {words.map((item) => (
              <li
                key={item.word}
                className="flex items-baseline gap-1.5 rounded-full border border-line bg-bg px-2.5 py-1 text-xs text-ink/90"
              >
                {item.word}
                <span className="font-mono text-[10px] text-muted">{item.count}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-xs text-muted">Add text to see the most used words.</p>
        )}
      </div>
    </div>
  );
}
