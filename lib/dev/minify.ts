export type CodeResult = { output: string; error: string };

const MARK = "\u0000";
const JS_BLOCKS = /`(?:[^`\\]|\\.)*`/g;
const CSS_STRINGS = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g;
const HTML_BLOCKS = /<(pre|textarea|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi;

function protect(input: string, pattern: RegExp): { text: string; parts: string[] } {
  const parts: string[] = [];
  const text = input.replace(pattern, (found) => {
    parts.push(found);
    return `${MARK}${parts.length - 1}${MARK}`;
  });
  return { text, parts };
}

function restore(text: string, parts: string[]): string {
  return text.replace(/\u0000(\d+)\u0000/g, (_all, index: string) => parts[Number(index)] ?? "");
}

function stripCssComments(input: string): string {
  let out = "";
  let quote = "";
  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (quote) {
      out += char;
      if (char === "\\") {
        out += input[index + 1] ?? "";
        index += 1;
      } else if (char === quote) {
        quote = "";
      }
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      out += char;
      continue;
    }
    if (char === "/" && input[index + 1] === "*") {
      const end = input.indexOf("*/", index + 2);
      index = end === -1 ? input.length : end + 1;
      continue;
    }
    out += char;
  }
  return out;
}

function stripJsComments(input: string): string {
  let out = "";
  let quote = "";
  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (quote) {
      out += char;
      if (char === "\\") {
        out += input[index + 1] ?? "";
        index += 1;
      } else if (char === quote) {
        quote = "";
      }
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      out += char;
      continue;
    }
    if (char === "/" && input[index + 1] === "/") {
      while (index < input.length && input[index] !== "\n") index += 1;
      out += "\n";
      continue;
    }
    if (char === "/" && input[index + 1] === "*") {
      const end = input.indexOf("*/", index + 2);
      index = end === -1 ? input.length : end + 1;
      if (/\w/.test(out.slice(-1)) && /\w/.test(input[index + 1] ?? "")) out += " ";
      continue;
    }
    out += char;
  }
  return out;
}

export function minifyCss(input: string): CodeResult {
  if (!input.trim()) return { output: "", error: "" };
  const stripped = stripCssComments(input);
  const { text, parts } = protect(stripped, CSS_STRINGS);
  const minified = text
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
  return { output: restore(minified, parts), error: "" };
}

export function beautifyCss(input: string): CodeResult {
  if (!input.trim()) return { output: "", error: "" };
  const stripped = stripCssComments(input).trim();
  const { text, parts } = protect(stripped, CSS_STRINGS);
  const flat = text
    .replace(/\s+/g, " ")
    .replace(/\s*\{\s*/g, " {\n")
    .replace(/;\s*/g, ";\n")
    .replace(/\s*\}\s*/g, "\n}\n")
    .replace(/\s*\}\s*else\s*\{/g, "} else {");
  const lines = flat
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  let depth = 0;
  const out: string[] = [];
  for (const line of lines) {
    if (line.startsWith("}")) depth = Math.max(0, depth - 1);
    out.push(`${"  ".repeat(depth)}${line}`);
    if (line.endsWith("{")) depth += 1;
  }
  return { output: `${restore(out.join("\n"), parts)}\n`, error: "" };
}

export function minifyJs(input: string): CodeResult {
  if (!input.trim()) return { output: "", error: "" };
  const { text, parts } = protect(input, JS_BLOCKS);
  const stripped = stripJsComments(text);
  const collapsed = stripped
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
  return { output: restore(collapsed, parts), error: "" };
}

export function beautifyJs(input: string): CodeResult {
  if (!input.trim()) return { output: "", error: "" };
  const { text, parts } = protect(input, JS_BLOCKS);
  let depth = 0;
  const lines = text.split("\n").map((raw) => {
    const line = raw.trim();
    if (!line) return "";
    const leadingCloses = /^\}+/.exec(line)?.[0].length ?? 0;
    const indent = Math.max(0, depth - leadingCloses);
    const opens = (line.match(/\{/g) ?? []).length;
    const closes = (line.match(/\}/g) ?? []).length;
    depth = Math.max(0, depth + opens - closes);
    return `${"  ".repeat(indent)}${line}`;
  });
  return { output: `${restore(lines.join("\n"), parts)}\n`, error: "" };
}

const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

export function minifyHtml(input: string): CodeResult {
  if (!input.trim()) return { output: "", error: "" };
  const { text, parts } = protect(input, HTML_BLOCKS);
  const cleaned = text
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, "")
    .replace(/\s+/g, " ")
    .replace(/>\s+</g, "><")
    .trim();
  return { output: restore(cleaned, parts), error: "" };
}

export function beautifyHtml(input: string): CodeResult {
  if (!input.trim()) return { output: "", error: "" };
  const { text, parts } = protect(input, HTML_BLOCKS);
  const cleaned = text.replace(/<!--(?!\[if)[\s\S]*?-->/g, "").replace(/>\s*</g, ">\n<");
  let depth = 0;
  const out: string[] = [];

  for (const raw of cleaned.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const closing = /^<\//.test(line);
    if (closing) depth = Math.max(0, depth - 1);
    out.push(`${"  ".repeat(depth)}${line}`);

    const name = /^<([a-zA-Z][\w:-]*)/.exec(line)?.[1]?.toLowerCase();
    const selfClosing = /\/>$/.test(line) || line.startsWith("<!") || line.startsWith("<?");
    const hasClose = new RegExp(`</${name}\\s*>$`, "i").test(line);
    if (!closing && !selfClosing && name && !VOID_ELEMENTS.has(name) && !hasClose) depth += 1;
  }

  return { output: `${restore(out.join("\n"), parts)}\n`, error: "" };
}
