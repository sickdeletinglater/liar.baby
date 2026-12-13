import { JsonLd } from "@/components/ui/json-ld";
import { PillScroller } from "@/components/ui/kind-pills";
import { ShareEmbed } from "@/components/ui/share-embed";
import { ToolCard } from "@/components/ui/tool-card";
import { ToolMount } from "@/components/ui/tool-mount";
import { toolJsonLd, toolMetadata } from "@/lib/seo";
import { categories, categoryCounts, getTool, inCategory, tools } from "@/lib/tools";
import { displayName, displayTagline } from "@/lib/utils";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  return tool ? toolMetadata(tool) : {};
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const index = tools.findIndex((item) => item.slug === tool.slug);
  const kinds = [tool.category, ...(tool.also ?? [])];
  const sameCategory = tools.filter(
    (item) => item.slug !== tool.slug && kinds.some((kind) => inCategory(item, kind)),
  );
  const others = tools.filter((item) => !kinds.some((kind) => inCategory(item, kind)));
  const offset = others.length ? (index * 3) % others.length : 0;
  const rotated = [...others.slice(offset), ...others.slice(0, offset)];
  const related = [...sameCategory.slice(0, 2), ...rotated.slice(0, 2)];
  const kindLabel = categories.find((item) => item.id === tool.category)?.label ?? "tools";

  return (
    <>
      <JsonLd data={toolJsonLd(tool)} />

      <main id="main" className="mx-auto w-full max-w-[1180px]">
        <div className="flex min-h-[calc(100dvh-7rem)] flex-col justify-center">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 px-1 text-[12.5px] text-muted"
          >
            <Link href="/" className="transition-colors hover:text-ink">
              Home
            </Link>
            <span aria-hidden>/</span>
            <Link href="/tools" className="transition-colors hover:text-ink">
              Tools
            </Link>
            <span aria-hidden>/</span>
            <span className="text-ink">{displayName(tool.name)}</span>
          </nav>

          <nav aria-label="Tool kinds" className="mt-2">
            <PillScroller>
              <Link href="/tools" className="pill shrink-0 px-3.5">
                All
                <span className="pill-count">{tools.length}</span>
              </Link>
              {categories.map((item) => (
                <Link
                  key={item.id}
                  href={`/tools?kind=${item.id}`}
                  aria-pressed={inCategory(tool, item.id)}
                  className="pill shrink-0 px-3.5"
                >
                  {item.label}
                  <span className="pill-count">{categoryCounts.get(item.id) ?? 0}</span>
                </Link>
              ))}
            </PillScroller>
          </nav>

          <header className="clay mt-2 rounded-[26px] p-5 sm:p-7">
            <div className="min-w-0">
              <span className="chip">{kindLabel}</span>
              <h1 className="mt-3 text-[clamp(1.9rem,4vw,2.8rem)] leading-[1.02] text-ink">
                {displayName(tool.name)}
              </h1>
              <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-muted">
                {displayTagline(tool.tagline)}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <ShareEmbed slug={tool.slug} name={displayName(tool.name)} />
              </div>
            </div>
          </header>

          <div className="mt-4">
            <ToolMount slug={tool.slug} />
          </div>
        </div>

        <div className="mt-10 grid items-start gap-4 lg:grid-cols-2">
          <section className="clay rounded-[24px] p-5">
            <h2 className="text-[16px] font-semibold text-ink">About this tool</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{tool.description}</p>
          </section>

          <section className="clay rounded-[24px] p-5">
            <h2 className="text-[16px] font-semibold text-ink">Questions</h2>
            <div className="mt-2.5 space-y-1.5">
              {tool.faq.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-xl bg-[var(--color-sunken)] px-3.5 py-2.5 shadow-[inset_0_2px_4px_var(--clay-shade),inset_0_-1px_0_var(--clay-hi)]"
                >
                  <summary className="flex cursor-pointer list-none items-baseline justify-between gap-3 text-[13.5px] font-medium text-ink [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span
                      aria-hidden
                      className="text-muted transition-transform duration-200 group-open:rotate-45 group-hover:text-ink"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <section aria-labelledby="related" className="mt-5">
          <div className="flex items-center justify-between gap-2 px-1">
            <h2 id="related" className="text-[16px] font-semibold text-ink">
              Related tools
            </h2>
            <Link
              href="/tools"
              className="text-[12.5px] font-medium text-muted transition-colors hover:text-ink"
            >
              All {tools.length} tools
            </Link>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {related.map((item, relatedIndex) => (
              <ToolCard key={item.slug} tool={item} index={relatedIndex} />
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
