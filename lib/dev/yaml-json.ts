import { parseDocument, stringify } from "yaml";

export type Conversion = { output: string; error: string };

function jsonErrorLine(text: string, message: string): string {
  if (/line \d+ column \d+/i.test(message)) return message;
  const match = message.match(/position (\d+)/i);
  if (!match) return message;
  const position = Number(match[1]);
  const before = text.slice(0, position);
  const line = before.split("\n").length;
  const column = position - before.lastIndexOf("\n");
  return `${message} (line ${line}, column ${column})`;
}

function lineAt(text: string, position: number): string {
  const before = text.slice(0, Math.max(0, position));
  const line = before.split("\n").length;
  const column = position - before.lastIndexOf("\n");
  return ` (line ${line}, column ${column})`;
}

export function yamlToJson(text: string): Conversion {
  if (!text.trim()) return { output: "", error: "" };

  const document = parseDocument(text, { prettyErrors: false, strict: false });
  const issue = document.errors[0] ?? document.warnings[0];
  if (issue) {
    const spot = issue.linePos?.[0];
    const where = spot ? ` (line ${spot.line}, column ${spot.col})` : issue.pos?.[0] !== undefined ? lineAt(text, issue.pos[0]) : "";
    return { output: "", error: `${issue.message}${where}` };
  }

  try {
    const value = document.toJS({ maxAliasCount: 100 });
    return { output: JSON.stringify(value ?? null, null, 2), error: "" };
  } catch (cause) {
    return {
      output: "",
      error: cause instanceof Error ? cause.message : "This YAML could not be read.",
    };
  }
}

export function jsonToYaml(text: string): Conversion {
  if (!text.trim()) return { output: "", error: "" };

  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "This is not valid JSON.";
    return { output: "", error: jsonErrorLine(text, message) };
  }

  try {
    return { output: stringify(value, { indent: 2, lineWidth: 0, aliasDuplicateObjects: false }), error: "" };
  } catch (cause) {
    return {
      output: "",
      error: cause instanceof Error ? cause.message : "This value could not be written as YAML.",
    };
  }
}
