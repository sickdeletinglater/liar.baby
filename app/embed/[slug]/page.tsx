import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { EmbedFrame } from "@/components/embed/embed-frame";
import { ToolMount } from "@/components/ui/tool-mount";
import { getTool, tools } from "@/lib/tools";
import { displayName } from "@/lib/utils";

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
  return {
    title: tool ? `${tool.name} embed` : "embed",
    robots: { index: false, follow: false },
  };
}

export default async function EmbedPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  return (
    <main className="mx-auto w-full max-w-[1000px] px-3 py-4 sm:px-5">
      <script
        dangerouslySetInnerHTML={{
          __html:
            "(function(){var d=document.documentElement;d.dataset.embed='1';var t=new URLSearchParams(location.search).get('theme');if(t==='light'||t==='dark')d.dataset.theme=t;})()",
        }}
      />
      <EmbedFrame />
      <div className="mb-2 flex items-center justify-between gap-3 px-1">
        <p className="truncate text-[13px] font-medium text-ink">{displayName(tool.name)}</p>
        <Link
          href={`/tools/${tool.slug}`}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 text-[11px] text-muted underline decoration-line underline-offset-2 transition-colors hover:text-ink"
        >
          liar.baby
        </Link>
      </div>
      <ToolMount slug={tool.slug} />
    </main>
  );
}
