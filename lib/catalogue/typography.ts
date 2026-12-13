import type { Tool } from "@/lib/tools";

export const typographyTools: Tool[] = [
  {
    slug: "doc-converter",
    name: "Document Converter",
    seoTitle: "Document Converter – Markdown, HTML and Text",
    tagline: "Convert Markdown, HTML and plain text.",
    description:
      "Convert Markdown to HTML, HTML to Markdown, or either to plain text. Preview the result, copy it or download the converted file.",
    category: "typography",
    keywords: ["document converter", "markdown to html", "html to markdown", "text converter", "markdown converter"],
    faq: [
      { q: "Which formats are supported?", a: "Markdown, HTML and plain text. The converter handles common headings, lists, links, emphasis, code and quotes." },
      { q: "Does it keep the formatting?", a: "Headings, lists, links, emphasis, code and quotes keep their structure. Page styling is not carried over." },
      { q: "Can I download the result?", a: "Yes. Copy it or download it with the correct file extension." },
    ],
  },
  {
    slug: "font-explorer",
    name: "Font File Explorer",
    seoTitle: "Font File Explorer – Inspect TTF, OTF and WOFF",
    tagline: "Inspect a font and preview it at several sizes.",
    description:
      "Open a TTF, OTF, WOFF or WOFF2 font. See its name, glyph count, units and tables, then preview a sample at several sizes.",
    category: "typography",
    keywords: ["font explorer", "font inspector", "ttf viewer", "otf viewer", "font metadata"],
    faq: [
      { q: "What does the preview show?", a: "A sample line at several sizes, drawn in the loaded font, so you can compare the spacing." },
      { q: "Which font files work?", a: "TTF, OTF, WOFF and WOFF2. Very unusual or damaged files may not load." },
      { q: "Can I copy the CSS?", a: "Yes. The tool shows an @font-face snippet for the loaded font." },
    ],
  },
  {
    slug: "glyph-browser",
    name: "Glyph Browser",
    seoTitle: "Glyph Browser – Unicode Character and Code Point Finder",
    tagline: "Browse Unicode characters and copy their codes.",
    description:
      "Browse Unicode blocks, search by character or code point, and copy the character, HTML entity, CSS escape or JavaScript escape.",
    category: "typography",
    keywords: ["glyph browser", "unicode characters", "code point finder", "unicode table", "html entities"],
    faq: [
      { q: "Which Unicode blocks are included?", a: "Latin, Greek, Cyrillic, punctuation, currency, arrows, maths, shapes, symbols, dingbats and emoji." },
      { q: "How do I search?", a: "Choose a block and type a character, a hex code, or a code such as U+2192." },
      { q: "Is the chart font-dependent?", a: "Yes. Your system font decides how a character looks, and some may show as a box." },
    ],
  },
  {
    slug: "large-type",
    name: "Large Type",
    seoTitle: "Large Type – Make a Poster PNG from Text",
    tagline: "Turn a short phrase into a large poster image.",
    description:
      "Set a phrase, pick a colour theme and download a 1200 by 800 PNG poster. Large Type fits the text to the frame.",
    category: "typography",
    keywords: ["large type", "poster maker", "text to png", "typography poster", "quote image"],
    faq: [
      { q: "What size is the PNG?", a: "1200 by 800 pixels, with the text fitted to the frame." },
      { q: "Can I change the colours?", a: "Yes. Use a theme or pick your own text and background colours." },
      { q: "What can I use the poster for?", a: "Slides, social posts and short quotes. The 1200 by 800 frame suits most feeds." },
    ],
  },
  {
    slug: "line-height-calc",
    name: "Line Height Calculator",
    seoTitle: "Line Height Calculator – PX, Leading and CSS",
    tagline: "Find the line height and leading for a font size.",
    description:
      "Enter a font size and line-height ratio to get the line height in pixels, the leading, a CSS rule and a SwiftUI value. Preview the spacing as you type.",
    category: "typography",
    keywords: ["line height calculator", "leading calculator", "css line-height", "typography calculator", "line spacing"],
    faq: [
      { q: "What is leading?", a: "The space added between lines: line height minus font size." },
      { q: "Which ratio should I use?", a: "1.5 is a safe default for body text. Headings often use 1.1 to 1.3." },
      { q: "Does it support unitless CSS?", a: "Yes. The CSS result uses a unitless line-height value." },
    ],
  },
  {
    slug: "paper-sizes",
    name: "Paper Sizes",
    seoTitle: "Paper Sizes – ISO, US and JIS Size Reference",
    tagline: "Look up paper dimensions in mm, inches and pixels.",
    description:
      "Browse ISO, US, JIS and print paper sizes. Convert each size to millimetres, inches or pixels at your DPI and copy the @page CSS.",
    category: "typography",
    keywords: ["paper sizes", "a4 dimensions", "iso paper sizes", "paper size chart", "print css"],
    faq: [
      {
        q: "Are the dimensions exact?",
        a: "The sizes use the ISO 216, US, JIS and architectural definitions. Millimetre values are rounded for display.",
      },
      {
        q: "How are pixels calculated?",
        a: "Pixels use the resolution you choose. 300 DPI is the common print value; 96 DPI is the CSS default.",
      },
      {
        q: "Can I copy the print CSS?",
        a: "Yes. The @page button copies a size rule with the selected size and orientation.",
      },
    ],
  },
  {
    slug: "text-editor",
    name: "Text Editor",
    seoTitle: "Text Editor – Rich Text with HTML Export",
    tagline: "Write and format text, then export HTML or plain text.",
    description:
      "Write rich text with headings, lists, links and inline formatting. Export clean HTML or plain text.",
    category: "typography",
    keywords: ["text editor", "rich text editor", "html editor", "online notepad", "write text"],
    faq: [
      {
        q: "Can I paste formatted text?",
        a: "Yes. Pasted rich text keeps its headings, lists and links, and the export keeps them.",
      },
      {
        q: "Which formats can I export?",
        a: "A complete HTML document or a plain text file. You can also copy either format.",
      },
      {
        q: "Does the HTML include styles?",
        a: "No. It contains the formatted content, not the editor stylesheet.",
      },
    ],
  },
  {
    slug: "typo-calc",
    name: "Typography Calculator",
    seoTitle: "Typography Calculator – PX, PT, MM, EM and REM",
    tagline: "Convert typographic units and check print sizes.",
    description:
      "Convert pixels, points, picas, agates, ciceros, inches, millimetres, em and rem. Set the base font size and resolution, then copy every value.",
    category: "typography",
    keywords: ["typography calculator", "px to pt", "pt to px", "em converter", "typographic units"],
    faq: [
      {
        q: "Which resolution should I use?",
        a: "CSS uses 96 PPI by default. Use your print resolution for physical units such as points and millimetres.",
      },
      {
        q: "How do em and rem work?",
        a: "Both use the base font size here. In CSS, em follows the parent size and rem follows the root size.",
      },
      {
        q: "What is a cicero?",
        a: "A European type unit of 12 Didot points, about 4.512 mm.",
      },
    ],
  },
  {
    slug: "font-subsetter",
    name: "Font Subsetter",
    seoTitle: "Font Subsetter – Keep Only the Glyphs You Need",
    tagline: "Trim a font to the characters you use.",
    description:
      "Subset a TTF, OTF or WOFF font to the characters you need. Preview the result, download a smaller TTF and copy the font-face CSS.",
    category: "typography",
    keywords: ["font subsetter", "subset font", "reduce font size", "webfont", "ttf subset"],
    faq: [
      {
        q: "What is a font subset?",
        a: "A font file that keeps only the glyphs for the characters you choose. It can be much smaller than the original.",
      },
      {
        q: "Which files can I use?",
        a: "TTF, OTF and WOFF input. The result is a TTF file. WOFF2 input is not supported in this version.",
      },
      {
        q: "Does the subset keep every table?",
        a: "It keeps the outlines and basic metrics. Hinting and kerning tables may be dropped to make the file smaller.",
      },
    ],
  },
  {
    slug: "unicode-inspector",
    name: "Unicode Inspector",
    seoTitle: "Unicode Inspector – Code Points, UTF-8 and UTF-16",
    tagline: "Inspect characters and their codes.",
    description:
      "Inspect Unicode characters: code point, name, block, category, script, UTF-8 bytes, UTF-16 units, HTML entity and CSS escape. Names come from a bundled table.",
    category: "typography",
    keywords: ["unicode inspector", "unicode code point", "utf-8 bytes", "utf-16", "character inspector"],
    faq: [
      {
        q: "Can I paste a whole sentence?",
        a: "Yes. The inspector lists every character in the text with its codes and category.",
      },
      {
        q: "Where do the names come from?",
        a: "From a bundled Unicode name and block table. If the table cannot load, the code point, category and encoding data still work.",
      },
      {
        q: "Why does one emoji show several code points?",
        a: "Many emoji are sequences of code points joined by zero-width characters. The inspector shows each code point in the sequence.",
      },
    ],
  },
  {
    slug: "type-scale",
    name: "Type Scale Generator",
    seoTitle: "Type Scale Generator – Modular Scale and CSS Variables",
    tagline: "Build a modular type scale and copy the CSS.",
    description:
      "Set a base size and a ratio to get a full type scale, from small captions to large headings. Preview each step and copy the CSS variables.",
    category: "typography",
    keywords: [
      "type scale",
      "modular scale",
      "font scale generator",
      "typography scale",
      "css type scale",
    ],
    faq: [
      {
        q: "What ratio should I pick?",
        a: "1.2 to 1.333 suits most interfaces. A larger ratio makes the jump between steps stronger.",
      },
      {
        q: "How are the rem values made?",
        a: "Each pixel size is divided by 16, the default root size of a browser.",
      },
      {
        q: "Where does the scale start?",
        a: "Step 0 is the base size. Negative steps are smaller and positive steps are larger.",
      },
    ],
  },
  {
    slug: "text-effects",
    name: "CSS Text Effects",
    seoTitle: "CSS Text Effects – Shadow, Outline and Gradient",
    tagline: "Tune text shadow, outline and gradient fill with a live preview.",
    description:
      "Build layered text shadows, an outline stroke and a gradient fill on live preview text. Copy the CSS when it looks right.",
    category: "typography",
    keywords: [
      "css text effects",
      "text shadow generator",
      "text outline css",
      "gradient text",
      "css text style",
    ],
    faq: [
      {
        q: "Does the preview match the copied CSS?",
        a: "Yes. The preview and the CSS come from the same values, so what you see is what you copy.",
      },
      {
        q: "Can I combine an outline and a gradient?",
        a: "Yes. Both apply, which gives a gradient fill with a solid stroke around it.",
      },
      {
        q: "Why is my gradient text invisible?",
        a: "A gradient fill needs background-clip: text. The tool adds it, so check that the two colours are different enough.",
      },
    ],
  },
  {
    slug: "font-waterfall",
    name: "Font Waterfall",
    seoTitle: "Font Waterfall – Test a Font at Many Sizes",
    tagline: "See a font at many sizes and weights in one page.",
    description:
      "Load a Google Font by name or open a local font file, then see your sample text at eleven sizes and three weights. Good for checking spacing before you commit.",
    category: "typography",
    keywords: [
      "font waterfall",
      "font tester",
      "google fonts preview",
      "font size test",
      "type specimen",
    ],
    faq: [
      {
        q: "Do Google Fonts download to my device?",
        a: "The font file comes from Google's servers and the browser caches it. Your sample text stays in the page.",
      },
      {
        q: "Which font files work?",
        a: "TTF, OTF, WOFF and WOFF2. The file is loaded into the page and never uploaded.",
      },
      {
        q: "Why do the weights look alike?",
        a: "A family with one weight only has that weight, so the browser fakes bold. Compare the 400 and 700 rows to see it.",
      },
    ],
  },
];
