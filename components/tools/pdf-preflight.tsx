"use client";

import { useState } from "react";
import { DropZone, Note, Stats } from "@/components/ui";
import {
  loadPdf,
  pageInfos,
  pointsToMm,
  type PageInfo,
} from "@/lib/pdf/core";
import { cn, downloadText, formatBytes } from "@/lib/utils";

type Check = { label: string; detail: string; level: "ok" | "warn" | "info" };

type Report = {
  name: string;
  size: number;
  version: string;
  pages: number;
  title: string;
  author: string;
  creator: string;
  producer: string;
  created: string;
  modified: string;
  pageInfo: PageInfo[];
  checks: Check[];
};

export default function PdfPreflight() {
  const [report, setReport] = useState<Report | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setBusy(true);
    setError("");
    setReport(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const header = new TextDecoder("latin1").decode(bytes.slice(0, 12));
      const version = /%PDF-(\d+\.\d+)/.exec(header)?.[1] ?? "unknown";
      const doc = await loadPdf(file);
      const infos = pageInfos(doc);
      const uniquePapers = [...new Set(infos.map((page) => page.paper))];
      const rotated = infos.filter((page) => page.rotation !== 0).length;
      const checks: Check[] = [];
      checks.push({
        label: "Page count",
        detail: `${infos.length} page${infos.length === 1 ? "" : "s"}`,
        level: infos.length ? "ok" : "warn",
      });
      checks.push({
        label: "Page sizes",
        detail:
          uniquePapers.length === 1
            ? uniquePapers[0]
            : `${uniquePapers.length} different sizes: ${uniquePapers.join(", ")}`,
        level: uniquePapers.length === 1 ? "ok" : "warn",
      });
      checks.push({
        label: "Rotation",
        detail: rotated ? `${rotated} rotated page${rotated === 1 ? "" : "s"}` : "No rotated pages",
        level: rotated ? "info" : "ok",
      });
      checks.push({
        label: "File size",
        detail: formatBytes(file.size),
        level: file.size > 25 * 1024 * 1024 ? "warn" : "ok",
      });
      const title = doc.getTitle() ?? "";
      const author = doc.getAuthor() ?? "";
      checks.push({
        label: "Metadata",
        detail:
          title || author
            ? [title, author].filter(Boolean).join(" · ")
            : "No title or author",
        level: title || author ? "ok" : "info",
      });
      checks.push({
        label: "PDF version",
        detail: version,
        level: version === "unknown" ? "warn" : "ok",
      });
      setReport({
        name: file.name,
        size: file.size,
        version,
        pages: infos.length,
        title,
        author,
        creator: doc.getCreator() ?? "",
        producer: doc.getProducer() ?? "",
        created: doc.getCreationDate()?.toLocaleString() ?? "",
        modified: doc.getModificationDate()?.toLocaleString() ?? "",
        pageInfo: infos,
        checks,
      });
    } catch {
      setError("This PDF could not be read. It may be encrypted or damaged.");
    } finally {
      setBusy(false);
    }
  }

  function downloadReport() {
    if (!report) return;
    downloadText(
      JSON.stringify(
        {
          ...report,
          pageInfo: report.pageInfo.map((page) => ({
            ...page,
            widthMm: Math.round(pointsToMm(page.width)),
            heightMm: Math.round(pointsToMm(page.height)),
          })),
        },
        null,
        2,
      ),
      `${report.name.replace(/\.pdf$/i, "")}-preflight.json`,
      "application/json",
    );
  }

  return (
    <div className="card p-5 sm:p-6">
      <DropZone
        accept="application/pdf,.pdf"
        onFiles={addFile}
        compact={Boolean(report)}
        title="Drop a PDF or paste here"
        hint="PDF"
      />

      {busy ? <p className="mt-4 text-xs text-muted">Reading the PDF…</p> : null}

      {report ? (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
            <Stats
              items={[
                { label: "pages", value: String(report.pages) },
                { label: "size", value: formatBytes(report.size) },
                { label: "version", value: report.version },
              ]}
            />
            <button type="button" className="btn" onClick={downloadReport}>
              Download
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="label">Metadata</p>
              <dl className="mt-2 space-y-1 text-xs">
                {[
                  ["Title", report.title],
                  ["Author", report.author],
                  ["Creator", report.creator],
                  ["Producer", report.producer],
                  ["Created", report.created],
                  ["Modified", report.modified],
                ].map(([label, value]) => (
                  <div key={label} className="flex gap-2">
                    <dt className="w-20 shrink-0 text-muted">{label}</dt>
                    <dd className="min-w-0 break-words text-ink/90">{value || "—"}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <p className="label">Checks</p>
              <ul className="mt-2 space-y-1.5 text-xs">
                {report.checks.map((check) => (
                  <li key={check.label} className="flex items-start gap-2">
                    <span
                      className={cn(
                        "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                        check.level === "ok"
                          ? "bg-emerald-400"
                          : check.level === "warn"
                            ? "bg-amber-400"
                            : "bg-muted",
                      )}
                    />
                    <span className="min-w-0">
                      <span className="text-ink/90">{check.label}:</span>{" "}
                      <span className="text-muted">{check.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-5">
            <p className="label">Pages</p>
            <div className="mt-2 max-h-64 overflow-y-auto rounded-xl border border-line">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-panel text-[10px] uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-3 py-2 font-normal">#</th>
                    <th className="px-3 py-2 font-normal">Size</th>
                    <th className="px-3 py-2 font-normal">Paper</th>
                    <th className="px-3 py-2 font-normal">Rotation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {report.pageInfo.map((page, index) => (
                    <tr key={index} className="text-ink/80">
                      <td className="px-3 py-1.5 font-mono text-muted">{index + 1}</td>
                      <td className="px-3 py-1.5 font-mono">
                        {Math.round(page.width)}×{Math.round(page.height)} pt
                      </td>
                      <td className="px-3 py-1.5">{page.paper}</td>
                      <td className="px-3 py-1.5 font-mono text-muted">{page.rotation}°</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}
    </div>
  );
}
