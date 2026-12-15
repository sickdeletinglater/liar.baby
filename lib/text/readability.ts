const STOP_WORDS = new Set(
  `a about above after again against all am an and any are as at be because been before being below
  between both but by can cannot could did do does doing down during each few for from further had has
  have having he her here hers herself him himself his how i if in into is it its itself just me more
  most my myself no nor not now of off on once only or other our ours ourselves out over own same she
  should so some such than that the their theirs them themselves then there these they this those
  through to too under until up very was we were what when where which while who whom why will with
  would you your yours yourself yourselves`
    .split(/\s+/)
    .filter(Boolean),
);

export function isStopWord(word: string): boolean {
  return STOP_WORDS.has(word.toLowerCase());
}

/** Rough English syllable count. Good enough for a reading score. */
export function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const groups = clean
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "")
    .replace(/^y/, "")
    .match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export type Readability = {
  words: number;
  sentences: number;
  syllables: number;
  complexWords: number;
  averageSentence: number;
  averageSyllables: number;
  flesch: number | null;
  kincaid: number | null;
  fog: number | null;
  longestSentence: { text: string; words: number } | null;
  readingTime: string;
};

function headline(score: number): string {
  if (score >= 80) return "Very easy";
  if (score >= 70) return "Easy";
  if (score >= 60) return "Plain English";
  if (score >= 50) return "Fairly hard";
  if (score >= 30) return "Hard";
  return "Very hard";
}

export function fleschLabel(score: number | null): string {
  return score === null ? "—" : `${score.toFixed(1)} · ${headline(score)}`;
}

export function analyse(text: string): Readability {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      words: 0,
      sentences: 0,
      syllables: 0,
      complexWords: 0,
      averageSentence: 0,
      averageSyllables: 0,
      flesch: null,
      kincaid: null,
      fog: null,
      longestSentence: null,
      readingTime: "0 sec",
    };
  }

  const wordList = trimmed.match(/[\p{L}\p{N}’'-]+/gu) ?? [];
  const words = wordList.length;
  const sentences = Math.max(
    1,
    trimmed.split(/[.!?]+["')\]]*\s*/).filter((part) => part.trim().length > 0).length,
  );
  const syllableCount = wordList.reduce((sum, word) => sum + countSyllables(word), 0);
  const complexWords = wordList.filter((word) => countSyllables(word) >= 3).length;
  const averageSentence = words / sentences;
  const averageSyllables = words ? syllableCount / words : 0;

  const longest = trimmed
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => ({
      text: sentence.trim(),
      words: (sentence.match(/[\p{L}\p{N}’'-]+/gu) ?? []).length,
    }))
    .sort((a, b) => b.words - a.words)[0];

  const minutes = words / 200;

  return {
    words,
    sentences,
    syllables: syllableCount,
    complexWords,
    averageSentence,
    averageSyllables,
    flesch: 206.835 - 1.015 * averageSentence - 84.6 * averageSyllables,
    kincaid: 0.39 * averageSentence + 11.8 * averageSyllables - 15.59,
    fog: words ? 0.4 * (averageSentence + (100 * complexWords) / words) : null,
    longestSentence: longest ?? null,
    readingTime: minutes < 1 ? `${Math.max(1, Math.ceil(minutes * 60))} sec` : `${Math.ceil(minutes)} min`,
  };
}

export function wordFrequency(
  text: string,
  limit = 20,
  skipStopWords = true,
): { word: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const raw of text.toLowerCase().match(/[\p{L}\p{N}’'-]+/gu) ?? []) {
    const word = raw.replace(/^[’'-]+|[’'-]+$/g, "");
    if (word.length < 2) continue;
    if (skipStopWords && isStopWord(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts]
    .sort(([a, countA], [b, countB]) => countB - countA || (a < b ? -1 : a > b ? 1 : 0))
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}
