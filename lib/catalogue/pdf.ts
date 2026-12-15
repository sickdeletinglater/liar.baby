import type { Tool } from "@/lib/tools";

export const pdfTools: Tool[] = [
  {
    slug: "pdf-to-images",
    name: "PDF to Images",
    seoTitle: "PDF to Images – Save Every Page as PNG or JPG",
    tagline: "Turn the pages of a PDF into image files.",
    description:
      "Open a PDF and render every page to an image at 1x, 2x or 3x scale. Choose PNG or JPEG, check the thumbnails, then save one page or all pages as a ZIP.",
    category: "pdf",
    keywords: [
      "pdf to images",
      "pdf to png",
      "pdf to jpg",
      "pdf page image",
      "pdf export pages",
    ],
    faq: [
      {
        q: "Which scale should I pick?",
        a: "1x matches the page size on screen. Use 2x or 3x when the image goes to print or a retina screen.",
      },
      {
        q: "Does it work with a password-protected PDF?",
        a: "No. Remove the password in your PDF reader first, then open the file here.",
      },
      {
        q: "Can I get the text instead?",
        a: "This tool makes images. Use a PDF text extractor when you need selectable text.",
      },
    ],
  },
  {
    slug: "image-to-pdf",
    name: "Images to PDF",
    seoTitle: "Images to PDF – Combine Images into One PDF",
    tagline: "Turn images into a PDF.",
    description:
      "Combine PNG, JPG, WebP and other images into a PDF. Reorder pages, set paper size, orientation, fit and margins, then download.",
    category: "pdf",
    keywords: [
      "images to pdf",
      "jpg to pdf",
      "png to pdf",
      "combine images",
      "photo to pdf",
    ],
    faq: [
      {
        q: "Which image formats work?",
        a: "PNG, JPG and WebP, plus any other image your browser can decode.",
      },
      {
        q: "Can I change the page order?",
        a: "Yes. Use the arrow buttons before you export.",
      },
      {
        q: "Which page size should I use?",
        a: "A4 is the usual choice. Fit the image when you want the page to match the picture exactly.",
      },
    ],
  },
  {
    slug: "pdf-compressor",
    name: "PDF Compressor",
    seoTitle: "PDF Compressor – Reduce PDF File Size",
    tagline: "Shrink a PDF.",
    description:
      "Compress a PDF. Set JPEG quality, resolution and grayscale, then compare the original and new file size.",
    category: "pdf",
    keywords: [
      "pdf compressor",
      "compress pdf",
      "reduce pdf size",
      "shrink pdf",
      "pdf optimizer",
    ],
    faq: [
      {
        q: "Does compression keep text selectable?",
        a: "No. Raster compression turns each page into an image. Links and selectable text are lost.",
      },
      {
        q: "Why did my PDF get bigger?",
        a: "Image-heavy files can grow at high quality or resolution. Lower the quality or use 1× resolution.",
      },
      {
        q: "Can I compress several PDFs?",
        a: "One file at a time. Run the next file after the download finishes.",
      },
    ],
  },
  {
    slug: "pdf-organiser",
    name: "PDF Organiser",
    seoTitle: "PDF Organiser – Reorder, Merge and Delete Pages",
    tagline: "Merge and arrange PDF pages.",
    description:
      "Drop one or more PDFs, reorder, rotate or delete pages, and export a new document.",
    category: "pdf",
    keywords: [
      "pdf organiser",
      "merge pdf",
      "reorder pdf pages",
      "delete pdf pages",
      "pdf page sorter",
    ],
    faq: [
      {
        q: "Can I merge several PDFs?",
        a: "Yes. Drop them together and their pages are added to the page list.",
      },
      {
        q: "Does this change my files?",
        a: "No. The export writes a new PDF and leaves the originals alone.",
      },
      {
        q: "Can I rotate a page?",
        a: "Yes. Select a page, then use the rotate buttons.",
      },
    ],
  },
  {
    slug: "pdf-page-numberer",
    name: "PDF Page Numbers",
    seoTitle: "PDF Page Numbers – Add Numbers to a PDF",
    tagline: "Add page numbers to a PDF.",
    description:
      "Add page numbers to a PDF. Choose the format, start number, corner, size, margin and text colour, then download the new file.",
    category: "pdf",
    keywords: [
      "pdf page numbers",
      "number pdf pages",
      "add page numbers",
      "pdf pagination",
      "page number stamp",
    ],
    faq: [
      {
        q: "Can I start at a number other than 1?",
        a: "Yes. Set the first number before you export.",
      },
      {
        q: "Does it change the original PDF?",
        a: "No. It writes a numbered copy.",
      },
      {
        q: "Can I put numbers at the top?",
        a: "Yes. Pick any of the six corner or centre positions.",
      },
    ],
  },
  {
    slug: "pdf-preflight",
    name: "PDF Preflight",
    seoTitle: "PDF Preflight – Page Sizes and Metadata Check",
    tagline: "Check a PDF before print.",
    description:
      "Run a PDF preflight. Check page count, page sizes, rotation, metadata, file size and PDF version, then download the report as JSON.",
    category: "pdf",
    keywords: [
      "pdf preflight",
      "pdf checker",
      "pdf page size",
      "pdf metadata",
      "print preflight",
    ],
    faq: [
      {
        q: "What does preflight check?",
        a: "Page count, page sizes, rotation, metadata, file size and the PDF version.",
      },
      {
        q: "Does it repair the PDF?",
        a: "No. It reports what it finds so you can fix the file in an editor.",
      },
      {
        q: "Can I check several files?",
        a: "One file at a time. The report is a JSON file you can keep or share.",
      },
    ],
  },
  {
    slug: "pdf-rotate-crop",
    name: "PDF Rotate & Crop",
    seoTitle: "PDF Rotate and Crop – Fix Page Orientation",
    tagline: "Rotate or crop PDF pages.",
    description:
      "Rotate PDF pages and crop margins. Fit pages to A4, Letter or another paper size, then download the new PDF.",
    category: "pdf",
    keywords: [
      "rotate pdf",
      "crop pdf",
      "pdf orientation",
      "pdf margins",
      "crop pdf to a4",
    ],
    faq: [
      {
        q: "Does cropping delete content?",
        a: "The crop box hides content outside the area. The page data is still in the file.",
      },
      {
        q: "Can I rotate only one page?",
        a: "Yes. Select a page and use Rotate − or Rotate +.",
      },
      {
        q: "Can I fit every page to A4?",
        a: "Yes. Choose A4 under Crop to paper before export.",
      },
    ],
  },
  {
    slug: "pdf-text",
    name: "PDF Text Extractor",
    seoTitle: "PDF Text Extractor – Copy Text From a PDF",
    tagline: "Pull the text out of a PDF, page by page.",
    description:
      "Load a PDF and read its selectable text page by page. Copy one page or save the whole document as a text file.",
    category: "pdf",
    keywords: [
      "pdf text extractor",
      "pdf to text",
      "copy pdf text",
      "extract pdf text",
      "pdf reader",
    ],
    faq: [
      {
        q: "Why is a page empty?",
        a: "The page is a scan. Its text is pixels, so there is nothing to copy without OCR.",
      },
      {
        q: "Does it upload my file?",
        a: "No. The PDF is read in your browser.",
      },
      {
        q: "Are the line breaks exact?",
        a: "Close but not perfect. A PDF stores text positions, not sentences.",
      },
    ],
  },
  {
    slug: "pdf-watermark",
    name: "PDF Watermark",
    seoTitle: "PDF Watermark – Add Text or a Logo",
    tagline: "Stamp text or a logo on every PDF page.",
    description:
      "Add a text or image watermark to each page with size, angle, colour and opacity controls. Preview the first page and download the new PDF.",
    category: "pdf",
    keywords: [
      "pdf watermark",
      "stamp pdf",
      "add logo to pdf",
      "confidential stamp",
      "watermark pdf",
    ],
    faq: [
      {
        q: "Can I tile the watermark?",
        a: "Yes for text. Tiling repeats the text across the page.",
      },
      {
        q: "Does it change the page content?",
        a: "No. The watermark is drawn on top of each page.",
      },
      {
        q: "Can I use a transparent logo?",
        a: "Yes. A transparent PNG keeps its transparency.",
      },
    ],
  },
  {
    slug: "pdf-scale",
    name: "PDF Page Scaler",
    seoTitle: "PDF Page Scaler – Fit Pages to A4 or Letter",
    tagline: "Scale or fit PDF pages to a paper size.",
    description:
      "Fit every page of a PDF to A4, Letter or a custom size. Each page keeps its aspect ratio and sits centred on the new sheet.",
    category: "pdf",
    keywords: [
      "pdf scale",
      "fit to a4",
      "resize pdf pages",
      "pdf page size",
      "letter to a4",
    ],
    faq: [
      {
        q: "Does it stretch the pages?",
        a: "No. Pages are scaled to fit, so the shape stays right.",
      },
      {
        q: "Is the text still selectable?",
        a: "Yes. The page content is scaled, not turned into an image.",
      },
      {
        q: "What about rotated pages?",
        a: "A rotated page keeps its rotation and is centred on the new sheet.",
      },
    ],
  },
  {
    slug: "pdf-signer",
    name: "PDF Signer",
    seoTitle: "PDF Signer – Draw and Place a Signature on a PDF",
    tagline: "Draw a signature and put it on a PDF.",
    description:
      "Draw a signature with the mouse, the pen or a finger, or drop a PNG of it. Choose the page, the corner and the width, then place it with pdf-lib and download the signed PDF. The file never leaves the browser.",
    category: "pdf",
    also: ["files"],
    keywords: [
      "pdf signer",
      "sign a pdf",
      "add signature to pdf",
      "electronic signature",
      "signature image pdf",
    ],
    faq: [
      {
        q: "Is this a legal electronic signature?",
        a: "It adds a picture of your signature to the page. That suits most forms and letters, but it is not a certificate-based digital signature, so a country or a company that needs one will not accept it.",
      },
      {
        q: "Can I sign every page?",
        a: "Yes. Turn on Sign every page. Otherwise the signature goes on the page number you type.",
      },
      {
        q: "Does it keep the rest of the PDF?",
        a: "Yes. Only a small image is added. The text, the links and the other pages stay as they were, so the text stays selectable.",
      },
    ],
  },
  {
    slug: "pdf-unlock",
    name: "PDF Unlock",
    seoTitle: "PDF Unlock – Remove a Password You Already Know",
    tagline: "Remove the password from a PDF you can open.",
    description:
      "Type the password the PDF asks for, then get a copy that opens with no password. Each page is copied as a picture at 150 dpi, so the new file needs no key. Only unlock files you have the right to open.",
    category: "pdf",
    also: ["files"],
    keywords: [
      "pdf unlock",
      "remove pdf password",
      "unlock pdf file",
      "pdf password remover",
      "password free pdf",
    ],
    faq: [
      {
        q: "Do I need the password?",
        a: "Yes. The tool opens the PDF with the password you type. It does not guess or crack one.",
      },
      {
        q: "Why is the text gone?",
        a: "Each page is copied as a picture, so the words are pixels. The look is the same, but you cannot select or search the text in the new file.",
      },
      {
        q: "Is the password sent anywhere?",
        a: "No. The page, the password and the PDF stay in your browser. Nothing is uploaded.",
      },
    ],
  },
  {
    slug: "pdf-redactor",
    name: "PDF Redactor",
    seoTitle: "PDF Redactor – Black Out Text for Good",
    tagline: "Black out parts of a PDF before you share it.",
    description:
      "Drag black boxes over names, numbers or any words you must hide. The pages are then rebuilt as pictures with the boxes burned in, so the covered text is gone from the file and cannot be copied, searched or recovered.",
    category: "pdf",
    also: ["files"],
    keywords: [
      "pdf redactor",
      "black out pdf",
      "hide text in pdf",
      "redact pdf online",
      "remove text from pdf",
    ],
    faq: [
      {
        q: "Is the text really removed?",
        a: "Yes. A plain black rectangle only hides the words, and a reader can still copy them. Here the page is turned into a picture with the box drawn into the pixels, so only solid black is left under it.",
      },
      {
        q: "Can I mark several pages?",
        a: "Yes. Move between pages with Prev and Next and drag as many boxes as you need on each page.",
      },
      {
        q: "Why does the new PDF have no selectable text?",
        a: "Every page becomes a picture, which is the price of a sure removal. Keep the original if you need the text layer.",
      },
    ],
  },
];
