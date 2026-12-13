"use client";

import { useState } from "react";
import { Check, CopyButton, Field, Segmented, Slider } from "@/components/ui";
import { downloadText } from "@/lib/utils";

type Mode = "paragraphs" | "words";
type Language = "latin" | "english";

const latinWords =
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum curabitur pretium tincidunt lacus nulla gravida orci a odio".split(
    " ",
  );

const englishWords =
  "the of and to in that is was it for on with as by at from this be have not are but or they you we can all will one more when what which there their but so if no up out about into than then them these some could would should make made take give know think want need work place time year way day thing part life hand eye world home page text word line order group number system program service company market money market value change result problem fact study book water light sound image colour design space form".split(
    " ",
  );

function pick(words: string[]): string {
  return words[Math.floor(Math.random() * words.length)] ?? words[0];
}

function sentence(words: string[], length: number): string {
  const parts = Array.from({ length }, () => pick(words));
  const text = parts.join(" ");
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

function generate(options: {
  mode: Mode;
  language: Language;
  count: number;
  sentences: number;
  startWithLorem: boolean;
}): string {
  const words = options.language === "latin" ? latinWords : englishWords;
  const count = Math.max(1, options.count);

  if (options.mode === "words") {
    const list: string[] = [];
    if (options.startWithLorem) list.push("lorem", "ipsum", "dolor", "sit", "amet");
    while (list.length < count) list.push(pick(words));
    const text = list.slice(0, count).join(" ");
    return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
  }

  const paragraphs: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const sentences: string[] = [];
    for (let line = 0; line < Math.max(1, options.sentences); line += 1) {
      const length = 8 + Math.floor(Math.random() * 12);
      sentences.push(sentence(words, length));
    }
    paragraphs.push(sentences.join(" "));
  }

  if (options.startWithLorem) {
    paragraphs[0] = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. ${paragraphs[0]}`;
  }
  return paragraphs.join("\n\n");
}

export default function LoremIpsum() {
  const [mode, setMode] = useState<Mode>("paragraphs");
  const [language, setLanguage] = useState<Language>("latin");
  const [count, setCount] = useState(3);
  const [sentences, setSentences] = useState(4);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [text, setText] = useState(() =>
    generate({ mode: "paragraphs", language: "latin", count: 3, sentences: 4, startWithLorem: true }),
  );

  function build(next?: Partial<Parameters<typeof generate>[0]>) {
    setText(
      generate({
        mode,
        language,
        count,
        sentences,
        startWithLorem,
        ...next,
      }),
    );
  }

  const wordCount = text.split(/\s+/).filter(Boolean).length;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Mode"
          value={mode}
          onChange={(next) => {
            setMode(next);
            build({ mode: next });
          }}
          options={[
            { value: "paragraphs", label: "Paragraphs" },
            { value: "words", label: "Words" },
          ]}
        />
        <Segmented
          label="Language"
          value={language}
          onChange={(next) => {
            setLanguage(next);
            build({ language: next });
          }}
          options={[
            { value: "latin", label: "Latin" },
            { value: "english", label: "English" },
          ]}
        />
        <Check
          label="Start with Lorem ipsum"
          checked={startWithLorem}
          onChange={(next) => {
            setStartWithLorem(next);
            build({ startWithLorem: next });
          }}
        />
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Field label={mode === "paragraphs" ? "Paragraphs" : "Words"} hint={String(count)}>
          <input
            type="range"
            className="range w-full"
            min={1}
            max={mode === "paragraphs" ? 20 : 500}
            value={count}
            onChange={(event) => {
              const next = Number(event.target.value);
              setCount(next);
              build({ count: next });
            }}
            aria-label={mode === "paragraphs" ? "Paragraph count" : "Word count"}
          />
        </Field>

        {mode === "paragraphs" ? (
          <Slider
            label="Sentences per paragraph"
            value={sentences}
            min={1}
            max={10}
            onChange={(next) => {
              setSentences(next);
              build({ sentences: next });
            }}
            display={String(sentences)}
          />
        ) : (
          <div />
        )}
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="label">Result</p>
          <p className="font-mono text-[11px] text-muted">
            {wordCount} words · {text.length} characters
          </p>
        </div>
        <textarea
          className="field mt-1.5 min-h-64 resize-y text-sm leading-relaxed"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label="Generated text"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary px-3 py-1.5 text-xs" onClick={() => build()}>
          Generate again
        </button>
        <CopyButton value={text} className="px-3 py-1.5 text-xs" />
        <button
          type="button"
          className="btn btn-ghost px-3 py-1.5 text-xs"
          onClick={() => downloadText(text, "lorem-ipsum.txt")}
          disabled={!text}
        >
          Download .txt
        </button>
      </div>
    </div>
  );
}
