export type EscapeLanguage = "json" | "javascript" | "python" | "sql";

const CONTROL: Record<string, string> = {
  "\b": "\\b",
  "\f": "\\f",
  "\n": "\\n",
  "\r": "\\r",
  "\t": "\\t",
};

function escapeCode(text: string, language: "javascript" | "python"): string {
  let output = "";
  for (const character of text) {
    if (character === "\\") output += "\\\\";
    else if (CONTROL[character]) output += CONTROL[character];
    else if (character === '"') output += '\\"';
    else if (character === "'" && language === "python") output += "\\'";
    else if (character.charCodeAt(0) < 0x20) {
      output += `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`;
    } else output += character;
  }
  return output;
}

export function escapeFor(text: string, language: EscapeLanguage): string {
  if (!text) return "";
  if (language === "json") return JSON.stringify(text).slice(1, -1);
  if (language === "sql") return text.replace(/'/g, "''");
  return escapeCode(text, language);
}

export function unescapeFor(text: string, language: EscapeLanguage): string {
  if (!text) return "";
  if (language === "sql") return text.replace(/''/g, "'");

  let output = "";
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character !== "\\") {
      output += character;
      continue;
    }
    const next = text[index + 1];
    if (!next) {
      output += "\\";
      break;
    }
    index += 1;
    if (next === "n") output += "\n";
    else if (next === "r") output += "\r";
    else if (next === "t") output += "\t";
    else if (next === "b") output += "\b";
    else if (next === "f") output += "\f";
    else if (next === "v") output += "\v";
    else if (next === "0") output += "\0";
    else if (next === "x" && /^[0-9a-f]{2}$/i.test(text.slice(index + 1, index + 3))) {
      output += String.fromCharCode(parseInt(text.slice(index + 1, index + 3), 16));
      index += 2;
    } else if (next === "u" && /^[0-9a-f]{4}$/i.test(text.slice(index + 1, index + 5))) {
      output += String.fromCharCode(parseInt(text.slice(index + 1, index + 5), 16));
      index += 4;
    } else if (next === "u" && text[index + 1] === "{") {
      const close = text.indexOf("}", index + 2);
      const code = close > 0 ? parseInt(text.slice(index + 2, close), 16) : NaN;
      if (Number.isFinite(code)) {
        output += String.fromCodePoint(code);
        index = close;
      } else output += "\\u";
    } else {
      output += next;
    }
  }
  return output;
}
