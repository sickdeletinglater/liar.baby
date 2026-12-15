"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import { formatXml, minifyXml } from "@/lib/dev/xml";
import { downloadText } from "@/lib/utils";

type Mode = "format" | "minify";

const SAMPLE = `<?xml version="1.0" encoding="UTF-8"?><catalogue><tool slug="qr-code"><name>QR Code Generator</name><tags><tag>qr</tag><tag>png</tag></tags></tool><tool slug="uuid-generator"><name>UUID Generator</name><tags><tag>uuid</tag></tags></tool></catalogue>`;

export default function XmlFormatter() {
  const [mode, setMode] = useState<Mode>("format");
  const [indent, setIndent] = useState<"2" | "4">("2");
  const [keepWhitespace, setKeepWhitespace] = useState(false);
  const [source, setSource] = useState(SAMPLE);

  const result = useMemo(
    () => (mode === "format" ? formatXml(source, Number(indent), keepWhitespace) : minifyXml(source)),
    [mode, indent, keepWhitespace, source],
  );

  const before = new Blob([source]).size;
  const after = new Blob([result.output]).size;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented<Mode>
          label="Mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "format", label: "Format" },
            { value: "minify", label: "Minify" },
          ]}
        />
        <div className="flex flex-wrap items-center gap-4">
          {mode === "format" ? (
            <Segmented<"2" | "4">
              label="Indent"
              value={indent}
              onChange={setIndent}
              options={[
                { value: "2", label: "2 spaces" },
                { value: "4", label: "4 spaces" },
              ]}
            />
          ) : null}
          <button type="button" className="btn px-2.5 py-1 text-xs" onClick={() => setSource(SAMPLE)}>
            Sample
          </button>
        </div>
      </div>

      {mode === "format" ? (
        <div className="mt-3">
          <Check
            label="Keep whitespace inside elements"
            checked={keepWhitespace}
            onChange={setKeepWhitespace}
          />
        </div>
      ) : null}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Field label="XML" hint={`${source.length} characters`}>
          <textarea
            className="field h-72 resize-y font-mono text-xs leading-relaxed"
            value={source}
            onChange={(event) => setSource(event.target.value)}
            placeholder="<root><item>value</item></root>"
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

      {result.error ? (
        <div className="mt-3">
          <Note>{result.error}</Note>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "input", value: `${before} bytes` },
            { label: "output", value: `${after} bytes` },
            {
              label: "change",
              value: before ? `${Math.round(((after - before) / before) * 100)}%` : "—",
            },
          ]}
        />
        <div className="flex gap-2">
          <CopyButton value={result.output} label="Copy XML" />
          <button
            type="button"
            className="btn"
            disabled={!result.output}
            onClick={() => downloadText(result.output, mode === "format" ? "formatted.xml" : "minified.xml", "application/xml")}
          >
            Download
          </button>
        </div>
      </div>
    </div>
  );
}
