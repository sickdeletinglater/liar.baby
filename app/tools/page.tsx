import { Suspense } from "react";
import { ToolsBrowser } from "@/components/ui/tools-browser";
import { categories, tools } from "@/lib/tools";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "all tools",
  description:
    "Every liar.baby tool in one list: images, audio, video, text, PDF, colour, code and more. Filter by kind, name or format and open the tool you need.",
  alternates: { canonical: "/tools" },
};

function BrowseSkeleton() {
  return (
    <div className="mt-4" aria-hidden>
      <div className="glass h-[116px] animate-pulse rounded-[24px] xl:h-[76px]" />
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 min-[1500px]:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="clay h-[150px] animate-pulse rounded-[20px]" />
        ))}
      </div>
    </div>
  );
}

export default function ToolsPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-[1400px]">
      <header className="clay rounded-[28px] p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip">{tools.length} tools</span>
          <span className="chip">{categories.length} kinds</span>
          <span className="chip chip-accent">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />
            no sign up
          </span>
        </div>
        <h1 className="mt-3 text-[clamp(2rem,4.4vw,3rem)] leading-[1.02] text-ink">
          All {tools.length} tools
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">
          Pick a kind, or filter by a name or a format. Every tool opens on its own page, and the
          list grows every week.
        </p>
      </header>

      <Suspense fallback={<BrowseSkeleton />}>
        <ToolsBrowser tools={tools} />
      </Suspense>
    </main>
  );
}
