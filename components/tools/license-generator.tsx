"use client";

import { useEffect, useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";
import { LICENSES, fillLicense, loadLicenseText, type LicenseId } from "@/lib/dev/licenses";
import { downloadText } from "@/lib/utils";

export default function LicenseGenerator() {
  const [id, setId] = useState<LicenseId>("mit");
  const [year, setYear] = useState(() => String(new Date().getFullYear()));
  const [author, setAuthor] = useState("");
  const [template, setTemplate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    setLoading(true);
    loadLicenseText(id)
      .then((text) => {
        if (!live) return;
        setTemplate(text);
        setError("");
      })
      .catch((cause: unknown) => {
        if (!live) return;
        setTemplate("");
        setError(cause instanceof Error ? cause.message : "The licence text could not be loaded.");
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [id]);

  const info = LICENSES.find((item) => item.id === id);
  const output = template && info ? fillLicense(template, info, year, author) : "";

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_140px_1fr]">
        <Field label="Licence">
          <select className="field" value={id} onChange={(event) => setId(event.target.value as LicenseId)}>
            {LICENSES.map((license) => (
              <option key={license.id} value={license.id}>
                {license.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Year" hint="optional">
          <input
            className="field"
            value={year}
            onChange={(event) => setYear(event.target.value)}
            placeholder="2026"
            inputMode="numeric"
          />
        </Field>
        <Field label="Copyright holder" hint="name or company">
          <input
            className="field"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            placeholder="Ada Lovelace"
          />
        </Field>
      </div>

      {info ? <p className="mt-3 text-xs text-muted">{info.summary}</p> : null}

      <div className="mt-4">
        <Field
          label="LICENSE"
          hint={loading ? "loading the text" : `${output.length} characters`}
        >
          <textarea
            className="field h-96 resize-y font-mono text-[11px] leading-relaxed"
            value={output}
            readOnly
            spellCheck={false}
            placeholder="The licence text shows here"
          />
        </Field>
      </div>

      {error ? (
        <div className="mt-3">
          <Note>{error}</Note>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "licence", value: info?.name ?? "—" },
            { label: "holder", value: author.trim() || "the copyright holder" },
            { label: "lines", value: String(output ? output.split("\n").length : 0) },
          ]}
        />
        <div className="flex gap-2">
          <CopyButton value={output} label="Copy text" />
          <button
            type="button"
            className="btn"
            disabled={!output}
            onClick={() => downloadText(output, "LICENSE")}
          >
            Download LICENSE
          </button>
        </div>
      </div>

      <div className="mt-4">
        <Note>
          This tool gives you the text, not legal advice. Read the licence before you publish, and
          keep the copyright line correct.
        </Note>
      </div>
    </div>
  );
}
