export type LicenseId = "mit" | "apache-2.0" | "bsd-3-clause" | "gpl-3.0" | "mpl-2.0" | "unlicense";

export type LicenseInfo = {
  id: LicenseId;
  name: string;
  file: string;
  /** Short plain-English summary of what the licence allows. */
  summary: string;
  /** True when the text has no copyright line and one is added on top. */
  prefixCopyright: boolean;
};

export const LICENSES: LicenseInfo[] = [
  {
    id: "mit",
    name: "MIT",
    file: "mit.txt",
    summary: "Do almost anything, keep the copyright notice, no warranty.",
    prefixCopyright: false,
  },
  {
    id: "apache-2.0",
    name: "Apache 2.0",
    file: "apache-2.0.txt",
    summary: "Permissive, with an explicit patent grant and a notice file.",
    prefixCopyright: true,
  },
  {
    id: "bsd-3-clause",
    name: "BSD 3-Clause",
    file: "bsd-3-clause.txt",
    summary: "Permissive like MIT, but the author's name cannot promote a fork.",
    prefixCopyright: false,
  },
  {
    id: "gpl-3.0",
    name: "GPL 3.0",
    file: "gpl-3.0.txt",
    summary: "Copyleft: a distributed fork must ship its source under the same licence.",
    prefixCopyright: true,
  },
  {
    id: "mpl-2.0",
    name: "MPL 2.0",
    file: "mpl-2.0.txt",
    summary: "File-level copyleft: changed files stay open, the rest can stay closed.",
    prefixCopyright: true,
  },
  {
    id: "unlicense",
    name: "Unlicense",
    file: "unlicense.txt",
    summary: "Public domain dedication. No conditions at all.",
    prefixCopyright: false,
  },
];

export function copyrightLine(year: string, author: string): string {
  const safeYear = year.trim() || String(new Date().getFullYear());
  const safeAuthor = author.trim() || "the copyright holder";
  return `Copyright (c) ${safeYear} ${safeAuthor}`;
}

export function fillLicense(text: string, info: LicenseInfo, year: string, author: string): string {
  const filled = text
    .replaceAll("{year}", year.trim() || String(new Date().getFullYear()))
    .replaceAll("{author}", author.trim() || "the copyright holder");
  if (!info.prefixCopyright) return filled;
  return `${copyrightLine(year, author)}\n\n${filled}`;
}

export async function loadLicenseText(id: LicenseId): Promise<string> {
  const info = LICENSES.find((item) => item.id === id);
  if (!info) throw new Error("This licence is not in the list.");
  const response = await fetch(`/licenses/${info.file}`);
  if (!response.ok) throw new Error("The licence text could not be loaded. Check your connection.");
  return response.text();
}
