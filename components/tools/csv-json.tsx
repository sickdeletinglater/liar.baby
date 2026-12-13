"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import { downloadText } from "@/lib/utils";

type Mode = "csv" | "json";

const SAMPLE = `name,role,city
Ada Lovelace,engineer,London
Grace Hopper,admiral,New York
"Katherine, Johnson",mathematician,Hampton`;

const DELIMITERS = [",", ";", "\t"] as const;

function detectDelimiter(text: string): string {
  const sample = text.split(/\r?\n/).slice(0, 5).join("\n");
  let best = ",";
  let bestCount = 0;
  for (const candidate of DELIMITERS) {
    const count = sample.split(candidate).length - 1;
    if (count > bestCount) {
      bestCount = count;
      best = candidate;
    }
  }
  return best;
}

function parseCsv(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
      continue;
    }

    if (char === delimiter) {
      row.push(field);
      field = "";
      continue;
    }

    if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      continue;
    }

    if (char === "\r") continue;

    field += char;
  }

  row.push(field);
  rows.push(row);

  return rows.filter((item) => !(item.length === 1 && item[0].trim() === ""));
}

function csvToJson(text: string): { output: string; rows: number; columns: number; delimiter: string } {
  if (!text.trim()) return { output: "", rows: 0, columns: 0, delimiter: "," };

  const delimiter = detectDelimiter(text);
  const rows = parseCsv(text, delimiter);
  if (!rows.length) throw new Error("No rows found. Add a header row and at least one line of data.");

  const header = rows[0].map((cell, index) => cell.trim() || `column ${index + 1}`);
  const records = rows.slice(1).map((line) => {
    const record: Record<string, string> = {};
    header.forEach((key, index) => {
      record[key] = line[index] ?? "";
    });
    return record;
  });

  return {
    output: JSON.stringify(records, null, 2),
    rows: records.length,
    columns: header.length,
    delimiter,
  };
}

function escapeCell(value: unknown): string {
  const text =
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);
  if (/[",\n\r;\t]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function jsonToCsv(text: string): { output: string; rows: number; columns: number } {
  if (!text.trim()) return { output: "", rows: 0, columns: 0 };

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("This is not valid JSON. Check the commas, the quotes and the brackets.");
  }

  const list = Array.isArray(parsed) ? parsed : [parsed];
  const objects = list.filter(
    (item): item is Record<string, unknown> => typeof item === "object" && item !== null && !Array.isArray(item),
  );

  if (!objects.length) throw new Error("Add an array of objects, or one object, to turn into CSV.");

  const keys: string[] = [];
  for (const object of objects) {
    for (const key of Object.keys(object)) {
      if (!keys.includes(key)) keys.push(key);
    }
  }

  const lines = [
    keys.map(escapeCell).join(","),
    ...objects.map((object) => keys.map((key) => escapeCell(object[key])).join(",")),
  ];

  return { output: lines.join("\n"), rows: objects.length, columns: keys.length };
}

export default function CsvJson() {
  const [mode, setMode] = useState<Mode>("csv");
  const [csvText, setCsvText] = useState(SAMPLE);
  const [jsonText, setJsonText] = useState(
    JSON.stringify(
      [
        { name: "Ada Lovelace", role: "engineer", city: "London" },
        { name: "Grace Hopper", role: "admiral", city: "New York" },
      ],
      null,
      2,
    ),
  );

  const result = useMemo(() => {
    try {
      if (mode === "csv") return { ...csvToJson(csvText), error: "" };
      return { ...jsonToCsv(jsonText), error: "" };
    } catch (cause) {
      return {
        output: "",
        rows: 0,
        columns: 0,
        error: cause instanceof Error ? cause.message : "This input could not be read.",
      };
    }
  }, [mode, csvText, jsonText]);

  const input = mode === "csv" ? csvText : jsonText;
  const setInput = mode === "csv" ? setCsvText : setJsonText;
  const inputLabel = mode === "csv" ? "CSV" : "JSON";
  const outputLabel = mode === "csv" ? "JSON" : "CSV";
  const fileName = mode === "csv" ? "data.json" : "data.csv";

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented<Mode>
          label="Direction"
          value={mode}
          onChange={setMode}
          options={[
            { value: "csv", label: "CSV to JSON" },
            { value: "json", label: "JSON to CSV" },
          ]}
        />
        <button
          type="button"
          className="btn btn-ghost px-3 text-[12.5px]"
          onClick={() => setInput(mode === "csv" ? SAMPLE : JSON.stringify([{ name: "Ada Lovelace" }], null, 2))}
        >
          Reset
        </button>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Field label={inputLabel} hint={`${input.length} characters`}>
          <textarea
            className="field h-72 resize-y font-mono text-xs leading-relaxed"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={mode === "csv" ? "name,role\ngrace,admiral" : '[{ "name": "grace" }]'}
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
            { label: "rows", value: String(result.rows) },
            { label: "columns", value: String(result.columns) },
          ]}
        />
        <div className="flex gap-2">
          <CopyButton value={result.output} label={`Copy ${outputLabel}`} />
          <button
            type="button"
            className="btn"
            onClick={() => downloadText(result.output, fileName)}
            disabled={!result.output}
          >
            Download
          </button>
        </div>
      </div>
    </div>
  );
}
