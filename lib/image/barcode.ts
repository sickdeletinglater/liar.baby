export type BarcodeType =
  | "microqr"
  | "datamatrix"
  | "azteccode"
  | "pdf417"
  | "code128"
  | "code39"
  | "ean13"
  | "upca";

export type BarcodeInfo = {
  name: string;
  category: "2d" | "1d";
  pattern: RegExp;
  placeholder: string;
  validate?: (value: string) => string | null;
};

const ASCII = /^[\u0000-\u007f]*$/;
const CODE39 = /^[A-Z0-9\-. $/+%]*$/;
const DIGITS = /^\d*$/;

export function mod10(digits: string, even: number, odd: number): number {
  let sum = 0;
  for (let index = 0; index < digits.length; index += 1) {
    sum += (digits.charCodeAt(index) - 48) * (index % 2 === 0 ? even : odd);
  }
  return (10 - (sum % 10)) % 10;
}

export const BARCODE_TYPES: Record<BarcodeType, BarcodeInfo> = {
  microqr: {
    name: "Micro QR",
    category: "2d",
    pattern: ASCII,
    placeholder: "Short text or URL",
  },
  datamatrix: {
    name: "Data Matrix",
    category: "2d",
    pattern: ASCII,
    placeholder: "Product ID or serial number",
  },
  azteccode: {
    name: "Aztec Code",
    category: "2d",
    pattern: ASCII,
    placeholder: "Boarding pass or ticket data",
  },
  pdf417: {
    name: "PDF417",
    category: "2d",
    pattern: ASCII,
    placeholder: "ID or licence data",
  },
  code128: {
    name: "Code 128",
    category: "1d",
    pattern: ASCII,
    placeholder: "ABC-12345",
  },
  code39: {
    name: "Code 39",
    category: "1d",
    pattern: CODE39,
    placeholder: "CODE39TEST",
  },
  ean13: {
    name: "EAN-13",
    category: "1d",
    pattern: DIGITS,
    placeholder: "5901234123457",
    validate: (value) => {
      if (!value) return null;
      if (!/^\d{12,13}$/.test(value)) return "EAN-13 needs 12 or 13 digits.";
      if (value.length === 13) {
        const expected = mod10(value.slice(0, 12), 1, 3);
        if (Number(value[12]) !== expected) {
          return `Check digit should be ${expected}.`;
        }
      }
      return null;
    },
  },
  upca: {
    name: "UPC-A",
    category: "1d",
    pattern: DIGITS,
    placeholder: "012345678905",
    validate: (value) => {
      if (!value) return null;
      if (!/^\d{11,12}$/.test(value)) return "UPC-A needs 11 or 12 digits.";
      if (value.length === 12) {
        const expected = mod10(value.slice(0, 11), 3, 1);
        if (Number(value[11]) !== expected) {
          return `Check digit should be ${expected}.`;
        }
      }
      return null;
    },
  },
};

export const BWIP_BCID: Record<BarcodeType, string> = {
  microqr: "microqrcode",
  datamatrix: "datamatrix",
  azteccode: "azteccode",
  pdf417: "pdf417",
  code128: "code128",
  code39: "code39",
  ean13: "ean13",
  upca: "upca",
};

export const BARCODE_OPTIONS = (
  Object.entries(BARCODE_TYPES) as [BarcodeType, BarcodeInfo][]
).map(([value, info]) => ({ value, label: info.name }));

export function barcodeIssue(content: string, type: BarcodeType): string | null {
  if (!content) return null;
  const info = BARCODE_TYPES[type];
  if (!info.pattern.test(content)) {
    return `This text has characters ${info.name} does not support.`;
  }
  return info.validate?.(content) ?? null;
}

export function filterBarcodeContent(content: string, type: BarcodeType): string {
  const value = type === "code39" ? content.toUpperCase() : content;
  const pattern = BARCODE_TYPES[type].pattern;
  return [...value].filter((character) => pattern.test(character)).join("");
}

export function barcodeError(cause: unknown): string {
  const message = cause instanceof Error ? cause.message : "Could not make this barcode.";
  return message.replace(/^(bwipp\.[^:]*|bwip-js):\s*/, "");
}
