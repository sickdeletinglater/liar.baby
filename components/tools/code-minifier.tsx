"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import {
  beautifyCss,
  beautifyHtml,
  beautifyJs,
  minifyCss,
  minifyHtml,
  minifyJs,
} from "@/lib/dev/minify";
import { downloadText } from "@/lib/utils";

type Language = "css" | "js" | "html";
type Action = "minify" | "beautify";

const SAMPLES: Record<Language, string> = {
  css: `/* cards */
.card {
  padding: 20px;
  border-radius: 16px;
  color: #1b1b1f;
}

@media (min-width: 600px) {
  .card { padding: 28px; }
}
`,
  js: `// total for the basket
function total(items) {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.count;
  }
  return sum;
}

export { total };
`,
  html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Sample page</title>
  </head>
  <body>
    <!-- the main block -->
    <main class="page">
      <h1>Hello</h1>
      <p>Some text with   extra   spaces.</p>
    </main>
  </body>
</html>
`,
};

const EXTENSIONS: Record<Language, string> = { css: "css", js: "js", html: "html" };

export default function CodeMinifier() {
  const [language, setLanguage] = useState<Language>("css");
  const [action, setAction] = useState<Action>("minify");
  const [source, setSource] = useState(SAMPLES.css);

  const result = useMemo(() => {
    if (action === "minify") {
      if (language === "css") return minifyCss(source);
      if (language === "js") return minifyJs(source);
      return minifyHtml(source);
    }
    if (language === "css") return beautifyCss(source);
    if (language === "js") return beautifyJs(source);
    return beautifyHtml(source);
  }, [language, action, source]);

  const before = new Blob([source]).size;
  const after = new Blob([result.output]).size;
  const change = before ? Math.round(((after - before) / before) * 100) : 0;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Segmented<Language>
            label="Language"
            value={language}
            onChange={(value) => {
              setLanguage(value);
              setSource(SAMPLES[value]);
            }}
            options={[
              { value: "css", label: "CSS" },
              { value: "js", label: "JavaScript" },
              { value: "html", label: "HTML" },
            ]}
          />
          <Segmented<Action>
            label="Action"
            value={action}
            onChange={setAction}
            options={[
              { value: "minify", label: "Minify" },
              { value: "beautify", label: "Beautify" },
            ]}
          />
        </div>
        <button type="button" className="btn px-2.5 py-1 text-xs" onClick={() => setSource(SAMPLES[language])}>
          Sample
        </button>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Field label="Source" hint={`${source.length} characters`}>
          <textarea
            className="field h-72 resize-y font-mono text-xs leading-relaxed"
            value={source}
            onChange={(event) => setSource(event.target.value)}
            placeholder="Paste your code here"
            spellCheck={false}
          />
        </Field>

        <Field label="Result" hint={`${result.output.length} characters`}>
          <textarea
            className="field h-72 resize-y font-mono text-xs leading-relaxed"
            value={result.output}
            readOnly
            placeholder="The result shows here"
            spellCheck={false}
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "before", value: `${before} bytes` },
            { label: "after", value: `${after} bytes` },
            { label: "change", value: before ? `${change > 0 ? "+" : ""}${change}%` : "—" },
          ]}
        />
        <div className="flex gap-2">
          <CopyButton value={result.output} label="Copy result" />
          <button
            type="button"
            className="btn"
            disabled={!result.output}
            onClick={() =>
              downloadText(
                result.output,
                `${action === "minify" ? "min" : "pretty"}.${EXTENSIONS[language]}`,
                language === "css" ? "text/css" : language === "js" ? "text/javascript" : "text/html",
              )
            }
          >
            Download
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <Note>
          The CSS and JavaScript passes are conservative. They remove comments and spare whitespace
          and keep strings and regexes intact, but they do not rename names or fold expressions.
          JavaScript keeps its line breaks, because a newline can end a statement.
        </Note>
        <Note>
          This is a quick clean-up, not a build step. Use a real minifier such as esbuild or csso
          when you ship code.
        </Note>
      </div>
    </div>
  );
}
