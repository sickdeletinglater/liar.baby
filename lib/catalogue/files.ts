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
];
