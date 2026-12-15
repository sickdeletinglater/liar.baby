"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Note, Stats } from "@/components/ui";
import { analyse, fleschLabel, wordFrequency } from "@/lib/text/readability";

const SAMPLE = `A good sentence says one thing. It uses a common word and the active voice. Most readers stop when a sentence runs long, so keep the average near fifteen words. Short text is easy to score, and this paragraph is here to show you how the numbers move.`;

export default function Readability() {
  const [text, setText] = useState(SAMPLE);
  const [skipCommon, setSkipCommon] = useState(true);

  const report = useMemo(() => analyse(text), [text]);
  const words = useMemo(() => wordFrequency(text, 20, skipCommon), [text, skipCommon]);

  const cards = [
    {
      label: "Flesch reading ease",
      value: fleschLabel(report.flesch),
      hint: "Higher is easier. 60 to 70 is plain English.",
    },
    {
      label: "Grade level",
      value: report.kincaid === null ? "—" : report.kincaid.toFixed(1),
      hint: "US school year that fits this text.",
    },
    {
      label: "Gunning fog",
      value: report.fog === null ? "—" : report.fog.toFixed(1),
      hint: "Years of school needed to read it once.",
    },
    {
      label: "Average sentence",
      value: report.words ? `${report.averageSentence.toFixed(1)} words` : "—",
      hint: "Words divided by sentences.",
    },
    {
      label: "Syllables per word",
      value: report.words ? report.averageSyllables.toFixed(2) : "—",
      hint: "Longer words lower the score.",
    },
  ];

  const summary = [
    `Words: ${report.words}`,
    `Sentences: ${report.sentences}`,
    `Average sentence: ${report.averageSentence.toFixed(1)} words`,
    `Syllables per word: ${report.averageSyllables.toFixed(2)}`,
    `Flesch reading ease: ${report.flesch === null ? "—" : report.flesch.toFixed(1)}`,
    `Flesch-Kincaid grade: ${report.kincaid === null ? "—" : report.kincaid.toFixed(1)}`,
    `Gunning fog: ${report.fog === null ? "—" : report.fog.toFixed(1)}`,
    `Complex words (3+ syllables): ${report.complexWords}`,
    `Reading time: ${report.readingTime}`,
  ].join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">Your text</span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => setText(SAMPLE)}
          >
            Sample
          </button>
          <button
            type="button"
            className="btn btn-ghost px-2 py-1 text-[11px]"
            onClick={() => setText("")}
            disabled={!text}
          >
            Clear
          </button>
          <CopyButton value={summary} label="Copy report" className="px-2 py-1 text-[11px]" />
        </div>
      </div>

      <textarea
        className="field mt-3 min-h-52 w-full resize-y text-sm leading-relaxed"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Paste the text you want to score."
        aria-label="Text to score"
        spellCheck={false}
      />

      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-line bg-bg p-3">
            <p className="label">{card.label}</p>
            <p className="mt-1 font-mono text-base leading-tight text-ink">{card.value}</p>
            <p className="mt-1.5 text-[11px] leading-snug text-muted">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "words", value: String(report.words) },
            { label: "sentences", value: String(report.sentences) },
            { label: "complex", value: String(report.complexWords) },
            { label: "read", value: report.readingTime },
          ]}
        />
        {report.longestSentence ? (
          <span className="text-[11px] text-muted">
            longest sentence: {report.longestSentence.words} words
          </span>
        ) : null}
      </div>

      {report.longestSentence ? (
        <div className="mt-4 rounded-xl border border-line bg-bg p-3">
          <p className="label">Longest sentence</p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink/90">
            {report.longestSentence.text}
          </p>
        </div>
      ) : null}

      <div className="mt-6 border-t border-line pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="label">Most used words</span>
          <Check label="Skip common words" checked={skipCommon} onChange={setSkipCommon} />
        </div>

        {words.length ? (
          <div className="mt-3 overflow-hidden rounded-lg border border-line">
            <table className="w-full text-left text-xs">
              <thead className="bg-sunken text-[11px] uppercase tracking-[0.1em] text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Word</th>
                  <th className="px-3 py-2 font-medium">Count</th>
                  <th className="px-3 py-2 font-medium">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {words.map((item) => (
                  <tr key={item.word}>
                    <td className="px-3 py-1.5 font-mono text-ink/90">{item.word}</td>
                    <td className="px-3 py-1.5 font-mono text-muted">{item.count}</td>
                    <td className="px-3 py-1.5 font-mono text-muted">
                      {report.words ? `${Math.round((item.count / report.words) * 100)}%` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-xs text-muted">Add text to see the most used words.</p>
        )}
      </div>

      {!report.words ? (
        <div className="mt-4">
          <Note>Add some text to get a score. A score needs at least one word.</Note>
        </div>
      ) : null}

      <p className="mt-4 text-[11px] leading-relaxed text-muted">
        The scores use the usual formulas: Flesch reading ease, Flesch-Kincaid grade and Gunning
        fog. Syllables come from a spelling rule, so a rare word can count one too many.
      </p>
    </div>
  );
}
