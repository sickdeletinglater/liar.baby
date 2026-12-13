export type FontFormat = "ttf" | "otf" | "woff";

export type FontSubset = {
  blob: Blob;
  family: string;
  glyphs: number;
  size: number;
  format: FontFormat;
};

export type FontInfo = {
  family: string;
  style: string;
  glyphs: number;
  size: number;
  format: FontFormat;
};

export function formatOf(name: string): FontFormat | undefined {
  const extension = name.split(".").pop()?.toLowerCase();
  if (extension === "ttf" || extension === "otf" || extension === "woff") return extension;
  return undefined;
}

export async function readFontInfo(file: File): Promise<FontInfo> {
  const format = formatOf(file.name);
  if (!format) throw new Error("Use a TTF, OTF or WOFF font file.");
  const { Font } = await import("fonteditor-core");
  const font = Font.create(await file.arrayBuffer(), { type: format });
  const data = font.get();
  return {
    family: data.name?.fontFamily || file.name.replace(/\.[^.]+$/, ""),
    style: data.name?.fontSubFamily || "Regular",
    glyphs: data.glyf.length,
    size: file.size,
    format,
  };
}

export function uniqueCharacters(text: string): string[] {
  return Array.from(new Set(Array.from(text))).filter((char) => {
    const code = char.codePointAt(0) ?? 0;
    return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff);
  });
}

export async function subsetFont(file: File, characters: string): Promise<FontSubset> {
  const format = formatOf(file.name);
  if (!format) throw new Error("Use a TTF, OTF or WOFF font file.");
  const chars = uniqueCharacters(characters);
  if (!chars.length) throw new Error("Add at least one character to keep.");

  const codes = chars.map((char) => char.codePointAt(0) ?? 0);
  const { Font } = await import("fonteditor-core");
  const font = Font.create(await file.arrayBuffer(), { type: format, subset: codes });
  const data = font.get();
  const output = font.write({ type: "ttf" });
  let bytes: ArrayBuffer;
  if (output instanceof ArrayBuffer) {
    bytes = output;
  } else if (ArrayBuffer.isView(output)) {
    const view = new Uint8Array(output.buffer, output.byteOffset, output.byteLength);
    bytes = new Uint8Array(view).buffer;
  } else {
    bytes = new TextEncoder().encode(String(output)).buffer;
  }

  return {
    blob: new Blob([bytes], { type: "font/ttf" }),
    family: data.name?.fontFamily || file.name.replace(/\.[^.]+$/, ""),
    glyphs: data.glyf.length,
    size: bytes.byteLength,
    format: "ttf",
  };
}

export function subsetName(name: string): string {
  return `${name.replace(/\.[^.]+$/, "")}-subset.ttf`;
}

export function fontFaceCss(family: string, fileName: string): string {
  return `@font-face {
  font-family: '${family.replace(/['\\]/g, "\\$&")}';
  src: url('${fileName.replace(/['\\]/g, "\\$&")}') format('truetype');
  font-display: swap;
}`;
}
