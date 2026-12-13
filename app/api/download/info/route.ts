import { NextResponse } from "next/server";
import { capabilities, fetchInfo } from "@/lib/download/server";
import { detectPlatform } from "@/lib/download/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await capabilities(), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body." }, { status: 400 });
  }

  const url = typeof (payload as { url?: unknown })?.url === "string" ? (payload as { url: string }).url : "";
  if (!detectPlatform(url)) {
    return NextResponse.json(
      { error: "Use a YouTube, SoundCloud, TikTok or Spotify link." },
      { status: 400 },
    );
  }

  try {
    const info = await fetchInfo(url);
    return NextResponse.json({ info }, { headers: { "Cache-Control": "no-store" } });
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "The link could not be read.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
