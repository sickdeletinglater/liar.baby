import { baseName, extensionOf, formatBytes } from "@/lib/utils";

export type FontFacts = {
  family: string;
  style: string;
  fullName: string;
  postScriptName: string;
  unitsPerEm: number;
  ascent: number;
  descent: number;
  lineGap: number;
  glyphCount: number;
  tables: string[];
};

export type LoadedFont = {
  fileName: string;
  fileSize: number;
  url: string;
  cssFamily: string;
  format: string;
  facts: FontFacts | null;
  face: FontFace;
};

type ParsedFont = {
  name?: {
    fontFamily?: string;
    fontSubFamily?: string;
    fullName?: string;
    postScriptName?: string;
  };
  glyf?: unknown[];
  head?: { unitsPerE?: number };
  hhea?: { ascent?: number; descent?: number; lineGap?: number };
  maxp?: { numGlyphs?: number };
};

const tableDescriptions: Record<string, string> = {
  "OS/2": "Windows metrics",
  GDEF: "Glyph definitions",
  GPOS: "Glyph positioning",
  GSUB: "Glyph substitution",
  cmap: "Character map",
  glyf: "Glyph outlines",
  head: "Font header",
  hhea: "Horizontal header",
  hmtx: "Horizontal metrics",
  kern: "Kerning pairs",
  loca: "Glyph locations",
  maxp: "Maximum profile",
  name: "Names and licence",
  post: "PostScript data",
  "CFF ": "Compact Font Format",
  CFF2: "Variable CFF outlines",
  fvar: "Variation axes",
  gvar: "Variation deltas",
  STAT: "Style attributes",
};

export function tableDescription(tag: string): string {
  return tableDescriptions[tag] ?? "Font table";
}

function fontFormat(extension: string): string {
  if (extension === "otf") return "opentype";
  if (extension === "woff") return "woff";
  if (extension === "woff2") return "woff2";
  return "truetype";
}

export function cssUsage(family: string, fileName: string, format: string): string {
  return `@font-face {
  font-family: '${family}';
  src: url('${fileName}') format('${format}');
  font-weight: normal;
  font-style: normal;
}

.my-text {
  font-family: '${family}', sans-serif;
}`;
}

export async function loadFontFile(file: File): Promise<LoadedFont> {
  const extension = extensionOf(file.name);
  if (!["ttf", "otf", "woff", "woff2"].includes(extension)) {
    throw new Error("Choose a TTF, OTF, WOFF or WOFF2 font file.");
  }
  const buffer = await file.arrayBuffer();
  let facts: FontFacts | null = null;

  if (extension !== "woff2") {
    try {
      const { Font } = (await import("fonteditor-core")) as unknown as {
        Font: {
          create: (
            input: ArrayBuffer,
            options: { type: string },
          ) => { get: () => unknown };
        };
      };
      const parsed = Font.create(buffer, { type: extension }).get() as ParsedFont;
      const family = parsed.name?.fontFamily?.trim() || baseName(file.name);
      const style = parsed.name?.fontSubFamily?.trim() || "Regular";
      facts = {
        family,
        style,
        fullName:
          parsed.name?.fullName?.trim() || `${family} ${style}`.trim(),
        postScriptName: parsed.name?.postScriptName?.trim() || "",
        unitsPerEm: parsed.head?.unitsPerE ?? 0,
        ascent: parsed.hhea?.ascent ?? 0,
        descent: parsed.hhea?.descent ?? 0,
        lineGap: parsed.hhea?.lineGap ?? 0,
        glyphCount: parsed.glyf?.length ?? parsed.maxp?.numGlyphs ?? 0,
        tables: Object.keys(parsed)
          .filter((key) => key in tableDescriptions)
          .sort(),
      };
    } catch {
      facts = null;
    }
  }

  const url = URL.createObjectURL(file);
  const cssFamily = `font-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  try {
    const face = new FontFace(cssFamily, `url(${url})`);
    await face.load();
    document.fonts.add(face);
    return {
      fileName: file.name,
      fileSize: file.size,
      url,
      cssFamily,
      format: fontFormat(extension),
      facts,
      face,
    };
  } catch {
    URL.revokeObjectURL(url);
    throw new Error("The font could not be loaded. The file may be damaged.");
  }
}

export function releaseFont(font: LoadedFont): void {
  document.fonts.delete(font.face);
  URL.revokeObjectURL(font.url);
}

export function fileSummary(font: LoadedFont): string {
  return `${font.fileName} · ${formatBytes(font.fileSize)}`;
}
