"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Stats } from "@/components/ui";
import { buildSignature } from "@/lib/dev/email-signature";
import { downloadText } from "@/lib/utils";

const EMPTY = {
  name: "",
  title: "",
  company: "",
  phone: "",
  email: "",
  website: "",
  photo: "",
};

export default function EmailSignature() {
  const [details, setDetails] = useState(EMPTY);

  const html = useMemo(() => buildSignature(details), [details]);

  function set(key: keyof typeof details, value: string) {
    setDetails((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name">
            <input
              className="field"
              value={details.name}
              onChange={(event) => set("name", event.target.value)}
              placeholder="Ada Lovelace"
              autoComplete="off"
            />
          </Field>
          <Field label="Job title">
            <input
              className="field"
              value={details.title}
              onChange={(event) => set("title", event.target.value)}
              placeholder="Lead engineer"
              autoComplete="off"
            />
          </Field>
          <Field label="Company">
            <input
              className="field"
              value={details.company}
              onChange={(event) => set("company", event.target.value)}
              placeholder="Acme"
              autoComplete="off"
            />
          </Field>
          <Field label="Phone">
            <input
              className="field"
              value={details.phone}
              onChange={(event) => set("phone", event.target.value)}
              placeholder="+1 555 0100"
              inputMode="tel"
              autoComplete="off"
            />
          </Field>
          <Field label="Email">
            <input
              className="field"
              value={details.email}
              onChange={(event) => set("email", event.target.value)}
              placeholder="ada@example.com"
              inputMode="email"
              autoComplete="off"
            />
          </Field>
          <Field label="Website">
            <input
              className="field"
              value={details.website}
              onChange={(event) => set("website", event.target.value)}
              placeholder="example.com"
              autoComplete="off"
            />
          </Field>
          <Field label="Photo URL (optional)" className="sm:col-span-2">
            <input
              className="field"
              value={details.photo}
              onChange={(event) => set("photo", event.target.value)}
              placeholder="https://example.com/photo.jpg"
              autoComplete="off"
            />
          </Field>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="label">Preview</span>
            <div className="flex gap-2">
              <CopyButton value={html} label="Copy HTML" />
              <button
                type="button"
                className="btn px-2.5 py-1 text-xs"
                disabled={!html}
                onClick={() => downloadText(`<!doctype html>\n<html><body>${html}</body></html>`, "signature.html", "text/html")}
              >
                Download
              </button>
            </div>
          </div>

          <div className="min-h-40 rounded-xl border border-line bg-white p-4">
            {html ? (
              <div dangerouslySetInnerHTML={{ __html: html }} />
            ) : (
              <p className="text-sm text-neutral-500">Add a name to see the signature.</p>
            )}
          </div>

          <div>
            <span className="label">HTML</span>
            <pre className="mt-1 max-h-52 overflow-auto whitespace-pre-wrap break-all rounded-xl border border-line bg-bg p-3 font-mono text-[11px] leading-relaxed text-ink/90">
              {html || "—"}
            </pre>
          </div>

          <Stats items={[{ label: "bytes", value: String(new TextEncoder().encode(html).length) }]} />
        </div>
      </div>
    </div>
  );
}
