import type { Tool } from "@/lib/tools";

export const filesTools: Tool[] = [
  {
    slug: "archive",
    name: "Zip and Unzip",
    seoTitle: "Zip and Unzip – Make a Zip File or Open One",
    tagline: "Make a zip file or open one.",
    description:
      "Drop several files to pack them into one zip, or drop a zip to see what is inside and save the files you want. Everything runs in the browser.",
    category: "files",
    keywords: ["zip file", "unzip", "make a zip", "extract zip", "compress files", "zip online"],
    faq: [
      {
        q: "How many files can I add?",
        a: "As many as your browser can hold in memory. A few hundred small files are fine, and one very large file is fine too.",
      },
      {
        q: "Are the files uploaded?",
        a: "No. The zip is built and opened in the tab. Nothing is sent to a server.",
      },
      {
        q: "Which zip files open?",
        a: "Standard zip files with no password. Encrypted zips are refused.",
      },
    ],
  },
  {
    slug: "file-splitter",
    name: "File Splitter",
    seoTitle: "File Splitter – Cut a File Into Smaller Parts",
    tagline: "Cut a file into parts you can send.",
    description:
      "Split a large file into parts of a size you choose, then download each part or all of them. Useful when a chat or upload form has a size limit.",
    category: "files",
    keywords: ["split file", "file splitter", "cut file", "large file parts", "split into chunks"],
    faq: [
      {
        q: "How do I put the parts back together?",
        a: "Join the parts in order with a command such as cat on macOS or Linux, or copy /b on Windows.",
      },
      {
        q: "Does the file change?",
        a: "No. The parts are exact slices of the original file, so the joined file matches the original byte for byte.",
      },
      {
        q: "What is the largest file?",
        a: "The limit is your browser memory. Files of a few gigabytes can work on a desktop with enough RAM.",
      },
    ],
  },
  {
    slug: "ocr",
    name: "OCR Text Reader",
    seoTitle: "OCR – Read Text from an Image or a PDF",
    tagline: "Pull the words out of a scan or a photo.",
    description:
      "Read text from a PNG, JPG or WebP, or from the pages of a scanned PDF. Tesseract runs in the tab, so the file is never uploaded. The tool reads up to 30 pages in one go.",
    category: "files",
    also: ["image", "pdf"],
    keywords: [
      "ocr",
      "image to text",
      "pdf to text",
      "scan to text",
      "read text from image",
      "text recognition",
    ],
    faq: [
      {
        q: "Why is the first run slow?",
        a: "The browser downloads the text engine and the language data once, about 10 MB. Later runs start at once, and the browser keeps the data.",
      },
      {
        q: "How do I get better results?",
        a: "Use a sharp scan, keep the text straight, and crop to the text. A page at 300 dpi reads much better than a phone photo in low light.",
      },
      {
        q: "Is my file uploaded?",
        a: "No. The image or PDF and the text stay in your browser. Only the engine and the language data come from the network.",
      },
    ],
  },
  {
    slug: "file-type-detector",
    name: "File Type Detector",
    seoTitle: "File Type Detector – Check What a File Really Is",
    tagline: "See the true type of a file.",
    description:
      "Read the first bytes of a file to find its real type, even when the name lies. See the type, the MIME type, the size and a hex dump of the head, and learn when a .jpg is really a PNG or a zip.",
    category: "files",
    keywords: [
      "file type detector",
      "check file type",
      "magic bytes",
      "file signature",
      "what file is this",
      "mime type check",
    ],
    faq: [
      {
        q: "How does it work?",
        a: "Most files start with a fixed pattern of bytes, called a magic number. A PNG starts with 89 50 4E 47 and a PDF with 25 50 44 46. The tool compares the head of your file with those patterns.",
      },
      {
        q: "Which types are known?",
        a: "Common images, audio, video, archives, PDFs, fonts, databases, executables, WebAssembly and plain text. A rare format shows as unknown with its hex dump.",
      },
      {
        q: "Is the whole file read?",
        a: "No. It reads the first 64 KB, which is enough for the signature. The file is not uploaded and is not changed.",
      },
    ],
  },
];
