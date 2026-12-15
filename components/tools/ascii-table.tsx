"use client";

import { useMemo, useState } from "react";
import { Segmented } from "@/components/ui";
import { asciiRows, hexOf, type AsciiRow } from "@/lib/nerd/ascii";
import { copyText } from "@/lib/utils";

type Filter = "all" | "control" | "printable" | "latin1";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "control", label: "Control" },
  { value: "printable", label: "Printable" },
  { value: "latin1", label: "Latin-1" },
];

function matches(row: AsciiRow, term: string): boolean {
  if (!term) return true;
  const haystack = `${row.code} ${hexOf(row.code)} ${row.code.toString(8)} ${row.code
    .toString(2)
    .padStart(8, "0")} ${row.char} ${row.name} ${row.entity}`.toLowerCase();
  return haystack.includes(term);
}

export default function AsciiTable() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [copied, setCopied] = useState("");

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return asciiRows.filter((row) => {
      if (filter === "control" && !row.control) return false;
      if (filter === "printable" && (row.control || row.code > 127)) return false;
      if (filter === "latin1" && (row.code < 160 || row.code > 255)) return false;
      return matches(row, term);
    });
  }, [query, filter]);

  async function copy(row: AsciiRow) {
    const value = row.control ? `0x${hexOf(row.code)}` : row.char;
    if (!(await copyText(value))) return;
    setCopied(`${row.code}:${value}`);
    window.setTimeout(() => setCopied((current) => (current === `${row.code}:${value}` ? "" : current)), 1400);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Filter" value={filter} onChange={setFilter} options={FILTERS} />
        <span className="text-[11px] text-muted">click a row to copy its character</span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input
          className="field min-w-56 flex-1 text-sm"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search a name, a code or a hex value, such as degree, 176 or amp"
          aria-label="Search the ASCII table"
          spellCheck={false}
        />
        <span className="font-mono text-[11px] text-muted">
          {rows.length} rows {copied ? `· copied ${copied.split(":")[1]}` : ""}
        </span>
      </div>

      <div className="mt-4 max-h-[26rem] overflow-auto rounded-xl border border-line">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="sticky top-0 z-10 bg-sunken text-[11px] uppercase tracking-[0.08em] text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">Dec</th>
              <th className="px-3 py-2 font-medium">Hex</th>
              <th className="px-3 py-2 font-medium">Oct</th>
              <th className="px-3 py-2 font-medium">Binary</th>
              <th className="px-3 py-2 font-medium">Char</th>
              <th className="px-3 py-2 font-medium">Entity</th>
              <th className="px-3 py-2 font-medium">Name</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr
                key={row.code}
                onClick={() => copy(row)}
                className="cursor-pointer transition-colors hover:bg-accent/10"
              >
                <td className="px-3 py-1.5 font-mono text-muted">{row.code}</td>
                <td className="px-3 py-1.5 font-mono text-ink/90">{hexOf(row.code)}</td>
                <td className="px-3 py-1.5 font-mono text-muted">{row.code.toString(8).padStart(3, "0")}</td>
                <td className="px-3 py-1.5 font-mono text-muted">
                  {row.code.toString(2).padStart(8, "0")}
                </td>
                <td className="px-3 py-1.5 font-mono text-base text-ink">{row.char || "—"}</td>
                <td className="whitespace-nowrap px-3 py-1.5 font-mono text-muted">
                  {row.entity || "—"}
                </td>
                <td className="px-3 py-1.5 text-ink/80">{row.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? (
          <p className="p-4 text-sm text-muted">No row matches that search.</p>
        ) : null}
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        ASCII covers 0 to 127. The Latin-1 block from 160 to 255 adds the accents and symbols of
        Western European text. Codes 128 to 159 are left out, because they differ between codepages.
      </p>
    </div>
  );
}
