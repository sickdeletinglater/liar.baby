"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import { jsonToYaml, yamlToJson } from "@/lib/dev/yaml-json";
import { downloadText } from "@/lib/utils";

type Direction = "yaml" | "json";

const SAMPLE_YAML = `service: liar
replicas: 2
enabled: true
hosts:
  - liar.baby
  - www.liar.baby
limits:
  cpu: "500m"
  memory: 512Mi
labels: { tier: web, owner: ops }
`;

const SAMPLE_JSON = JSON.stringify(
  {
    service: "liar",
    replicas: 2,
    enabled: true,
    hosts: ["liar.baby", "www.liar.baby"],
    labels: { tier: "web", owner: "ops" },
  },
  null,
  2,
);

export default function YamlJson() {
  const [direction, setDirection] = useState<Direction>("yaml");
  const [yamlText, setYamlText] = useState(SAMPLE_YAML);
  const [jsonText, setJsonText] = useState(SAMPLE_JSON);

  const result = useMemo(
    () => (direction === "yaml" ? yamlToJson(yamlText) : jsonToYaml(jsonText)),
    [direction, yamlText, jsonText],
  );

  const input = direction === "yaml" ? yamlText : jsonText;
  const setInput = direction === "yaml" ? setYamlText : setJsonText;
  const inputLabel = direction === "yaml" ? "YAML" : "JSON";
  const outputLabel = direction === "yaml" ? "JSON" : "YAML";
  const fileName = direction === "yaml" ? "data.json" : "data.yaml";

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented<Direction>
          label="Direction"
          value={direction}
          onChange={setDirection}
          options={[
            { value: "yaml", label: "YAML to JSON" },
            { value: "json", label: "JSON to YAML" },
          ]}
        />
        <div className="flex gap-2">
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            onClick={() => setInput(direction === "yaml" ? SAMPLE_YAML : SAMPLE_JSON)}
          >
            Sample
          </button>
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            onClick={() => {
              setYamlText("");
              setJsonText("");
            }}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Field label={inputLabel} hint={`${input.length} characters`}>
          <textarea
            className="field h-72 resize-y font-mono text-xs leading-relaxed"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={direction === "yaml" ? "key: value" : '{ "key": "value" }'}
            spellCheck={false}
          />
        </Field>

        <Field label={outputLabel} hint={`${result.output.length} characters`}>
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
            { label: "input", value: `${input.length} characters` },
            { label: "output", value: `${result.output.length} characters` },
            { label: "lines", value: String(result.output ? result.output.split("\n").length : 0) },
          ]}
        />
        <div className="flex gap-2">
          <CopyButton value={result.output} label={`Copy ${outputLabel}`} />
          <button
            type="button"
            className="btn"
            disabled={!result.output}
            onClick={() => downloadText(result.output, fileName, direction === "yaml" ? "application/json" : "text/yaml")}
          >
            Download
          </button>
        </div>
      </div>

      <div className="mt-4">
        <Note>
          YAML holds more than JSON: comments, anchors and dates. A file with comments loses them on
          the way to JSON, because JSON has no place to keep them.
        </Note>
      </div>
    </div>
  );
}
