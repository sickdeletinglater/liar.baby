"use client";

import { useMemo, useState } from "react";
import { Check, CopyButton, Field, Segmented } from "@/components/ui";

type Mode = "encode" | "decode";
type Style = "named" | "decimal" | "hex";

const named: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  copy: "©",
  reg: "®",
  trade: "™",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  bull: "•",
  deg: "°",
  plusmn: "±",
  times: "×",
  divide: "÷",
  micro: "µ",
  para: "¶",
  sect: "§",
  cent: "¢",
  pound: "£",
  euro: "€",
  yen: "¥",
  laquo: "«",
  raquo: "»",
  larr: "←",
  rarr: "→",
  uarr: "↑",
  darr: "↓",
  hearts: "♥",
  check: "✓",
};

const reverse = new Map(Object.entries(named).map(([name, char]) => [char, name]));

const basic: Record<string, string> = { "&": "amp", "<": "lt", ">": "gt", '"': "quot", "'": "apos" };

function numeric(char: string, style: Style): string {
  const code = char.codePointAt(0) ?? 0;
  return style === "hex" ? `&#x${code.toString(16).toUpperCase()};` : `&#${code};`;
}

function encode(text: string, style: Style, everything: boolean): string {
  let out = "";
  for (const char of text) {
    if (basic[char]) {
      out += style === "named" ? `&${basic[char]};` : numeric(char, style);
      continue;
    }
    if (char.charCodeAt(0) < 128) {
      out += char;
      continue;
    }
    if (!everything) {
      out += char;
      continue;
    }
    const name = style === "named" ? reverse.get(char) : undefined;
    out += name ? `&${name};` : numeric(char, style);
  }
  return out;
}

function decode(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (whole, body: string) => {
    if (body[0] === "#") {
      const hex = body[1] === "x" || body[1] === "X";
      const code = Number.parseInt(hex ? body.slice(2) : body.slice(1), hex ? 16 : 10);
      if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return whole;
      try {
        return String.fromCodePoint(code);
      } catch {
        return whole;
      }
    }
    return named[body.toLowerCase()] ?? whole;
  });
}

export default function HtmlEntities() {
  const [mode, setMode] = useState<Mode>("encode");
  const [style, setStyle] = useState<Style>("named");
  const [everything, setEverything] = useState(true);
  const [text, setText] = useState("");

  const output = useMemo(
    () => (mode === "encode" ? encode(text, style, everything) : decode(text)),
    [mode, style, everything, text],
  );

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "encode", label: "Encode" },
            { value: "decode", label: "Decode" },
          ]}
        />
        {mode === "encode" ? (
          <Segmented
            label="Entity style"
            value={style}
            onChange={setStyle}
            options={[
              { value: "named", label: "Named" },
              { value: "decimal", label: "Decimal" },
              { value: "hex", label: "Hex" },
            ]}
          />
        ) : null}
        {mode === "encode" ? (
          <Check
            label="Number every non-ASCII character"
            checked={everything}
            onChange={setEverything}
          />
        ) : null}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Input" hint={mode === "encode" ? "Plain text" : "Text with entities"}>
          <textarea
            className="field min-h-52 resize-y font-mono text-xs leading-relaxed"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={mode === "encode" ? "Type or paste text." : "&lt;p&gt;Hello &amp; welcome&lt;/p&gt;"}
          />
        </Field>

        <Field label="Result" hint={`${output.length} characters`}>
          <textarea
            className="field min-h-52 resize-y bg-[var(--color-sunken)] font-mono text-xs leading-relaxed"
            value={output}
            readOnly
            placeholder="The result shows here."
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <CopyButton value={output} className="px-3 py-1.5 text-xs" />
        <button
          type="button"
          className="btn btn-ghost px-3 py-1.5 text-xs"
          onClick={() => setText(output)}
          disabled={!output}
        >
          Use result as input
        </button>
        <p className="ml-auto font-mono text-[11px] text-muted">
          {text.length} → {output.length}
        </p>
      </div>
    </div>
  );
}
