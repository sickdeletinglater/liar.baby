import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "not found",
};

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-[560px] flex-col items-center justify-center px-5 text-center">
      <h1 className="text-[26px] font-semibold text-ink">This page is not here</h1>
      <Link href="/tools" className="btn btn-primary mt-4 text-[13px]">
        Browse the tools
      </Link>
    </main>
  );
}
