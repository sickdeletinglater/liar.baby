export type AsciiRow = {
  code: number;
  char: string;
  name: string;
  entity: string;
  control: boolean;
};

const CONTROLS = [
  "NUL", "SOH", "STX", "ETX", "EOT", "ENQ", "ACK", "BEL",
  "BS", "HT", "LF", "VT", "FF", "CR", "SO", "SI",
  "DLE", "DC1", "DC2", "DC3", "DC4", "NAK", "SYN", "ETB",
  "CAN", "EM", "SUB", "ESC", "FS", "GS", "RS", "US",
];

const CONTROL_NAMES = [
  "null", "start of heading", "start of text", "end of text",
  "end of transmission", "enquiry", "acknowledge", "bell",
  "backspace", "horizontal tab", "line feed", "vertical tab",
  "form feed", "carriage return", "shift out", "shift in",
  "data link escape", "device control 1", "device control 2", "device control 3",
  "device control 4", "negative acknowledge", "synchronous idle", "end of block",
  "cancel", "end of medium", "substitute", "escape",
  "file separator", "group separator", "record separator", "unit separator",
];

const PUNCTUATION_NAMES: Record<number, string> = {
  32: "space", 33: "exclamation mark", 34: "quotation mark", 35: "number sign",
  36: "dollar sign", 37: "percent sign", 38: "ampersand", 39: "apostrophe",
  40: "left parenthesis", 41: "right parenthesis", 42: "asterisk", 43: "plus sign",
  44: "comma", 45: "hyphen-minus", 46: "full stop", 47: "solidus",
  58: "colon", 59: "semicolon", 60: "less-than sign", 61: "equals sign",
  62: "greater-than sign", 63: "question mark", 64: "commercial at",
  91: "left square bracket", 92: "reverse solidus", 93: "right square bracket",
  94: "circumflex accent", 95: "low line", 96: "grave accent",
  123: "left curly bracket", 124: "vertical line", 125: "right curly bracket",
  126: "tilde",
};

const ENTITIES: Record<number, string> = {
  34: "&quot;", 38: "&amp;", 39: "&#39;", 60: "&lt;", 62: "&gt;", 160: "&nbsp;",
  161: "&iexcl;", 162: "&cent;", 163: "&pound;", 165: "&yen;", 167: "&sect;",
  169: "&copy;", 171: "&laquo;", 174: "&reg;", 176: "&deg;", 177: "&plusmn;",
  178: "&sup2;", 179: "&sup3;", 181: "&micro;", 183: "&middot;", 187: "&raquo;",
  188: "&frac14;", 189: "&frac12;", 190: "&frac34;", 191: "&iquest;",
  215: "&times;", 223: "&szlig;", 247: "&divide;",
};

const DIGIT_NAMES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

const LATIN1_NAMES = `no-break space|inverted exclamation mark|cent sign|pound sign|currency sign|yen sign|broken bar|section sign|diaeresis|copyright sign|feminine ordinal|left guillemet|not sign|soft hyphen|registered sign|macron|degree sign|plus-minus sign|superscript two|superscript three|acute accent|micro sign|pilcrow sign|middle dot|cedilla|superscript one|masculine ordinal|right guillemet|one quarter|one half|three quarters|inverted question mark|A with grave|A with acute|A with circumflex|A with tilde|A with diaeresis|A with ring above|AE ligature|C with cedilla|E with grave|E with acute|E with circumflex|E with diaeresis|I with grave|I with acute|I with circumflex|I with diaeresis|Eth|N with tilde|O with grave|O with acute|O with circumflex|O with tilde|O with diaeresis|multiplication sign|O with stroke|U with grave|U with acute|U with circumflex|U with diaeresis|Y with acute|Thorn|sharp s|a with grave|a with acute|a with circumflex|a with tilde|a with diaeresis|a with ring above|ae ligature|c with cedilla|e with grave|e with acute|e with circumflex|e with diaeresis|i with grave|i with acute|i with circumflex|i with diaeresis|eth|n with tilde|o with grave|o with acute|o with circumflex|o with tilde|o with diaeresis|division sign|o with stroke|u with grave|u with acute|u with circumflex|u with diaeresis|y with acute|thorn|y with diaeresis`.split("|");

function nameFor(code: number): string {
  if (code < 32) return `${CONTROLS[code]} (${CONTROL_NAMES[code]})`;
  if (code === 127) return "DEL (delete)";
  if (PUNCTUATION_NAMES[code]) return PUNCTUATION_NAMES[code];
  if (code >= 48 && code <= 57) return `digit ${DIGIT_NAMES[code - 48]}`;
  if (code >= 65 && code <= 90) return `capital letter ${String.fromCharCode(code)}`;
  if (code >= 97 && code <= 122) return `small letter ${String.fromCharCode(code)}`;
  if (code >= 160 && code <= 255) return LATIN1_NAMES[code - 160] ?? "Latin-1 character";
  return "character";
}

function buildRows(): AsciiRow[] {
  const rows: AsciiRow[] = [];
  for (let code = 0; code <= 255; code += 1) {
    if (code > 127 && code < 160) continue;
    rows.push({
      code,
      char: code < 32 || code === 127 ? "" : String.fromCharCode(code),
      name: nameFor(code),
      entity: ENTITIES[code] ?? "",
      control: code < 32 || code === 127,
    });
  }
  return rows;
}

export const asciiRows: AsciiRow[] = buildRows();

export function hexOf(code: number): string {
  return code.toString(16).toUpperCase().padStart(2, "0");
}
