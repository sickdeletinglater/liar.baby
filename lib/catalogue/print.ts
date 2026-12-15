import type { Tool } from "@/lib/tools";

export const printTools: Tool[] = [
  {
    slug: "imposer",
    name: "Print Imposer",
    seoTitle: "Print Imposer – Booklet and N-up PDF Layouts",
    tagline: "Arrange PDF pages for booklets or multi-page sheets.",
    description:
      "Impose a PDF for booklet printing or an N-up sheet. Set paper, orientation, margins, gutter and crop marks, then check the sheet preview and download the imposed PDF.",
    category: "print",
    keywords: [
      "print imposition",
      "booklet printing",
      "n-up pdf",
      "pdf booklet",
      "crop marks",
    ],
    faq: [
      {
        q: "How do I get the crop marks right?",
        a: "Set a bleed of 3 mm or more, then turn on crop marks. Print at 100 percent with the page scaling off.",
      },
      {
        q: "What does booklet mode do?",
        a: "It puts pages two-up in saddle-stitch order and pads the document to a multiple of four pages.",
      },
      {
        q: "Which paper sizes are supported?",
        a: "A4, A3, SRA3, Letter, Legal, Tabloid and 12 × 18 inches, in portrait or landscape.",
      },
    ],
  },
  {
    slug: "zine-imposer",
    name: "Zine Imposer",
    seoTitle: "Zine Imposer – Mini-zine and Accordion PDFs",
    tagline: "Turn a PDF into a folded mini-zine or accordion.",
    description:
      "Lay out a PDF as an 8-page mini-zine or an accordion strip. Add fold and cut guides, print the sheet, and fold it into a booklet.",
    category: "print",
    keywords: [
      "zine maker",
      "mini zine",
      "accordion fold",
      "zine template",
      "folded booklet",
    ],
    faq: [
      {
        q: "How many pages does the mini-zine use?",
        a: "Eight. The pages are placed on one landscape sheet with the top row upside down for the fold.",
      },
      {
        q: "Can I print double-sided?",
        a: "Yes for the accordion fold. The mini-zine is a single-sided sheet.",
      },
      {
        q: "Which paper suits a mini-zine?",
        a: "A4 or Letter in landscape. The sheet folds in half twice, then you cut the centre fold.",
      },
    ],
  },
  {
    slug: "riso-separator",
    name: "Riso Separator",
    seoTitle: "Riso Separator – Spot Colour Plates and Halftone",
    tagline: "Separate an image into black and spot-colour plates.",
    description:
      "Make transparent riso plates from an image. Separate black and two spot inks, add a halftone screen, preview each plate and download all layers as a ZIP.",
    category: "print",
    keywords: [
      "riso separator",
      "spot colour separation",
      "risograph plates",
      "halftone separator",
      "colour separation",
    ],
    faq: [
      {
        q: "What do I get back?",
        a: "A ZIP with one transparent PNG per ink plate and a composite preview.",
      },
      {
        q: "Can I change the inks?",
        a: "Yes. Pick a riso ink or choose a custom colour for each of the two spot plates.",
      },
      {
        q: "Can I set the halftone?",
        a: "Yes. Set the screen frequency and angle before you export, then compare the plates in the preview.",
      },
    ],
  },
  {
    slug: "label-sheet",
    name: "Label Sheet",
    seoTitle: "Label Sheet Generator – Print Address Labels",
    tagline: "Print address labels from a plain list.",
    description:
      "Paste addresses with a blank line between them and pick a label layout. The tool fills the sheet and gives you a PDF to print.",
    category: "print",
    keywords: [
      "label sheet",
      "address labels",
      "avery labels",
      "print labels",
      "mailing labels",
    ],
    faq: [
      {
        q: "How do I separate labels?",
        a: "Leave one blank line between entries. Lines inside an entry stay on one label.",
      },
      {
        q: "Will it match my Avery sheet?",
        a: "Pick the matching preset and print at 100 percent with scaling off.",
      },
      {
        q: "Can I print to a different paper size?",
        a: "Yes, but a mismatch may push labels off the sheet edge.",
      },
    ],
  },
  {
    slug: "passport-photo",
    name: "Passport Photo Sheet",
    seoTitle: "Passport Photo Sheet – Print Photo Sizes",
    tagline: "Crop a photo to passport size and print copies.",
    description:
      "Crop a portrait photo to a passport size and lay out copies on a photo sheet with cut marks. Download a PDF ready to print at 300 dpi.",
    category: "print",
    keywords: [
      "passport photo",
      "id photo",
      "print passport photos",
      "35x45 photo",
      "photo sheet",
    ],
    faq: [
      {
        q: "Which sizes are included?",
        a: "UK and EU 35 × 45 mm, US 2 × 2 in and China 33 × 48 mm.",
      },
      {
        q: "Is the photo stretched?",
        a: "No. It is centre-cropped to the chosen shape.",
      },
      {
        q: "Will it be accepted?",
        a: "The size is right, but each office has rules for the face, background and age. Check those yourself.",
      },
    ],
  },
  {
    slug: "grid-paper",
    name: "Grid Paper Generator",
    seoTitle: "Grid Paper Generator – Graph, Dot and Lined PDF",
    tagline: "Make printable graph, dot or lined paper.",
    description:
      "Choose a pattern, paper size, spacing and margin to get a printable PDF of graph, dot, lined or isometric paper. Set how many pages you need.",
    category: "print",
    keywords: [
      "grid paper",
      "graph paper pdf",
      "dot grid",
      "lined paper",
      "isometric paper",
    ],
    faq: [
      {
        q: "Which spacing should I use?",
        a: "5 mm suits graph paper. 7 to 8 mm suits writing lines.",
      },
      {
        q: "Can I print many pages?",
        a: "Yes, up to 10 pages in one PDF.",
      },
      {
        q: "Does the margin stay clear?",
        a: "Yes. The pattern stops at the margin so printers can grip the sheet.",
      },
    ],
  },
  {
    slug: "print-ruler",
    name: "Print Ruler",
    seoTitle: "Print Ruler – Check Your Printer Scale",
    tagline: "Print a ruler and check your printer scale.",
    description:
      "Print a 150 mm ruler with millimetre marks and a 50 mm check square. Measure the square to confirm the printer is not shrinking the page.",
    category: "print",
    keywords: [
      "print ruler",
      "scale test",
      "printer calibration",
      "measure print size",
      "mm ruler",
    ],
    faq: [
      {
        q: "The square is not 50 mm. What now?",
        a: "Turn off page scaling in the print dialog, or set it to 100 percent.",
      },
      {
        q: "Why does size matter?",
        a: "Printers often shrink to fit. That breaks labels and imposition layouts.",
      },
      {
        q: "Can I use it on Letter paper?",
        a: "Yes. The ruler is 150 mm, which fits both A4 and Letter.",
      },
    ],
  },
  {
    slug: "calendar-sheet",
    name: "Calendar Sheet",
    seoTitle: "Printable Calendar – Month or Whole Year Sheet",
    tagline: "Print a clean month or year calendar.",
    description:
      "Pick a year and a month, or the whole year, and get an A4 calendar sheet with clear day cells. Set the week start and add week numbers to a month sheet, then print or download the PDF.",
    category: "print",
    keywords: [
      "printable calendar",
      "month calendar pdf",
      "year planner",
      "blank calendar",
      "week numbers",
    ],
    faq: [
      {
        q: "Can I add my own notes?",
        a: "Not on the sheet itself. The day cells are empty on purpose, so you can write in them after you print the page.",
      },
      {
        q: "Why are week numbers missing on the year sheet?",
        a: "Twelve months on one page leaves little room per cell. Week numbers fit on a single-month sheet, where the cells are larger.",
      },
      {
        q: "Which way are the weeks counted?",
        a: "With Monday start the numbers are ISO 8601 weeks. With Sunday start the number is the ISO week that holds the Monday of the same row.",
      },
    ],
  },
];
