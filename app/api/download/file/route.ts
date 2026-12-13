import { NextResponse } from "next/server";
import { prepareDownload } from "@/lib/download/server";
import { detectPlatform, isOutputFormat } from "@/lib/download/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 600;

function asciiFallback(name: string): string {
  return name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url") ?? "";
  const format = searchParams.get("format") ?? "";
  const name = searchParams.get("name") ?? "";

  if (!detectPlatform(url)) {
    return NextResponse.json(
      { error: "Use a YouTube, SoundCloud, TikTok or Spotify link." },
      { status: 400 },
    );
  }
  if (!isOutputFormat(format)) {
    return NextResponse.json({ error: "Pick MP3, WAV, MP4 or Source." }, { status: 400 });
  }

  try {
    const file = await prepareDownload(url, format, name);
    return new Response(file.stream, {
      headers: {
        "Content-Type": file.mime,
        "Content-Length": String(file.size),
        "Content-Disposition": `attachment; filename="${asciiFallback(file.filename)}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
        "X-Filename": encodeURIComponent(file.filename),
        "Cache-Control": "no-store",
      },
    });
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "The file could not be downloaded.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
