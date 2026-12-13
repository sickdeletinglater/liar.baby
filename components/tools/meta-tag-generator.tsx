"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Stats } from "@/components/ui";

type Form = {
  title: string;
  description: string;
  url: string;
  image: string;
  site: string;
  type: string;
  twitter: string;
};

const EMPTY: Form = {
  title: "",
  description: "",
  url: "",
  image: "",
  site: "",
  type: "website",
  twitter: "",
};

const SAMPLE: Form = {
  title: "Small tools for everyday work",
  description: "Free tools for images, text and code.",
  url: "https://liar.baby",
  image: "https://liar.baby/opengraph-image",
  site: "liar",
  type: "website",
  twitter: "useliartools",
};

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/'/g, "&#39;");
}

function escapeText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function metaTag(name: string, content: string, attribute: "name" | "property" = "name"): string | null {
  const value = content.trim();
  return value ? `<meta ${attribute}="${name}" content="${escapeAttr(value)}">` : null;
}

export default function MetaTagGenerator() {
  const [form, setForm] = useState<Form>(EMPTY);

  const output = useMemo(() => {
    const title = form.title.trim();
    const description = form.description.trim();
    const url = form.url.trim();
    const image = form.image.trim();
    const site = form.site.trim();
    const handle = form.twitter.trim().replace(/^@+/, "");
    const twitter = handle ? `@${handle}` : "";
    const tags = [
      title ? `<title>${escapeText(title)}</title>` : null,
      metaTag("description", description),
      url ? `<link rel="canonical" href="${escapeAttr(url)}">` : null,
      metaTag("og:title", title, "property"),
      metaTag("og:description", description, "property"),
      metaTag("og:url", url, "property"),
      metaTag("og:image", image, "property"),
      metaTag("og:site_name", site, "property"),
      metaTag("og:type", form.type, "property"),
      metaTag("twitter:card", image ? "summary_large_image" : "summary"),
      metaTag("twitter:title", title),
      metaTag("twitter:description", description),
      metaTag("twitter:image", image),
      metaTag("twitter:site", twitter),
    ];
    return tags.filter((tag): tag is string => Boolean(tag)).join("\n");
  }, [form]);

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  const titleLength = form.title.trim().length;
  const descriptionLength = form.description.trim().length;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm leading-relaxed text-muted">
          Fill the fields you need. Empty fields are left out of the code.
        </p>
        <div className="flex gap-2">
          <button type="button" className="btn px-2.5 py-1 text-xs" onClick={() => setForm(SAMPLE)}>
            Sample
          </button>
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            onClick={() => setForm(EMPTY)}
            disabled={!Object.values(form).some((value) => value.trim())}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Page title" hint={`${titleLength}/60`} className="sm:col-span-2">
          <input
            className="field"
            value={form.title}
            onChange={(event) => set("title", event.target.value)}
            placeholder="A clear title for the page"
          />
        </Field>

        <Field label="Description" hint={`${descriptionLength}/160`} className="sm:col-span-2">
          <textarea
            className="field min-h-20 resize-y"
            value={form.description}
            onChange={(event) => set("description", event.target.value)}
            placeholder="One or two sentences that explain the page."
          />
        </Field>

        <Field label="Page URL" className="sm:col-span-2">
          <input
            className="field"
            type="url"
            value={form.url}
            onChange={(event) => set("url", event.target.value)}
            placeholder="https://example.com/page"
          />
        </Field>

        <Field label="Image URL" className="sm:col-span-2">
          <input
            className="field"
            type="url"
            value={form.image}
            onChange={(event) => set("image", event.target.value)}
            placeholder="https://example.com/preview.png"
          />
        </Field>

        <Field label="Site name">
          <input
            className="field"
            value={form.site}
            onChange={(event) => set("site", event.target.value)}
            placeholder="Your site"
          />
        </Field>

        <Field label="Page type">
          <select
            className="field"
            value={form.type}
            onChange={(event) => set("type", event.target.value)}
          >
            <option value="website">Website</option>
            <option value="article">Article</option>
            <option value="product">Product</option>
            <option value="profile">Profile</option>
            <option value="video.other">Video</option>
          </select>
        </Field>

        <Field label="Twitter" hint="optional" className="sm:col-span-2">
          <input
            className="field"
            value={form.twitter}
            onChange={(event) => set("twitter", event.target.value)}
            placeholder="@yoursite"
          />
        </Field>
      </div>

      <div className="mt-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="label">Generated tags</span>
          <div className="flex items-center gap-2">
            <CopyButton value={output} />
          </div>
        </div>
        <pre className="min-h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-ink/90">
          {output || <span className="text-muted">Your tags appear here.</span>}
        </pre>
        <Stats
          items={[
            { label: "title", value: titleLength ? `${titleLength} chars` : "—" },
            { label: "description", value: descriptionLength ? `${descriptionLength} chars` : "—" },
            { label: "tags", value: output ? String(output.split("\n").length) : "—" },
          ]}
        />
      </div>

    </div>
  );
}
