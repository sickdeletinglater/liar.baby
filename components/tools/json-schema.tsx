"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";
import { inferSchema, sampleJson } from "@/lib/dev/json-schema";
import { downloadText } from "@/lib/utils";

export default function JsonSchema() {
  const [source, setSource] = useState(sampleJson);
  const [title, setTitle] = useState("Root");

  const result = useMemo(() => {
    if (!source.trim()) return { text: "", error: "", definitions: [] as string[], properties: 0 };
    try {
      const value = JSON.parse(source) as unknown;
      const inferred = inferSchema(value, title.trim() || "Root");
      const properties =
        typeof inferred.schema.properties === "object" && inferred.schema.properties !== null
          ? Object.keys(inferred.schema.properties as Record<string, unknown>).length
          : Array.isArray(value)
            ? value.length
            : 0;
      return {
        text: inferred.text,
        error: "",
        definitions: inferred.definitions,
        properties,
      };
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "This is not valid JSON.";
      return { text: "", error: message, definitions: [] as string[], properties: 0 };
    }
  }, [source, title]);

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Field label="Root title" hint="used in the schema title" className="w-56">
          <input
            className="field"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Root"
            spellCheck={false}
          />
        </Field>
        <div className="flex gap-2">
          <button type="button" className="btn px-2.5 py-1 text-xs" onClick={() => setSource(sampleJson())}>
            Sample
          </button>
          <button type="button" className="btn px-2.5 py-1 text-xs" onClick={() => setSource("")}>
            Clear
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Field label="JSON sample" hint={`${source.length} characters`}>
          <textarea
            className="field h-80 resize-y font-mono text-xs leading-relaxed"
            value={source}
            onChange={(event) => setSource(event.target.value)}
            placeholder='{ "name": "Ada", "age": 36 }'
            spellCheck={false}
          />
        </Field>

        <Field label="JSON Schema (draft-07)" hint={`${result.text.length} characters`}>
          <textarea
            className="field h-80 resize-y font-mono text-xs leading-relaxed"
            value={result.text}
            readOnly
            placeholder="The schema shows here"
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
            { label: "properties", value: String(result.properties) },
            { label: "definitions", value: String(result.definitions.length) },
            { label: "bytes", value: String(new Blob([result.text]).size) },
          ]}
        />
        <div className="flex gap-2">
          <CopyButton value={result.text} label="Copy schema" />
          <button
            type="button"
            className="btn"
            disabled={!result.text}
            onClick={() => downloadText(result.text, "schema.json", "application/json")}
          >
            Download
          </button>
        </div>
      </div>

      <div className="mt-4">
        <Note>
          A schema from one sample describes that sample. It cannot know a field is optional, so
          every key becomes required. Shapes that repeat are moved to definitions and linked with
          $ref.
        </Note>
      </div>
    </div>
  );
}
