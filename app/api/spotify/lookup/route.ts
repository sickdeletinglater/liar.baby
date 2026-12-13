import { NextRequest } from "next/server";
import { callerIp, take } from "@/lib/rate-limit";
import { SpotifyError, isIsrc, isUpc, lookupByCode, lookupByLink, type CodeInput } from "@/lib/download/spotify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Limits keep the Spotify key alive. Two keys: one per caller, one for the whole site. */
const IP_LIMIT = 12;
const IP_WINDOW = 60_000;
const HOUR_LIMIT = 300;
const HOUR_WINDOW = 3_600_000;

const URI = /^spotify:(track|album):([A-Za-z0-9]+)$/;
const LINK = /(?:open\.spotify\.com|play\.spotify\.com)\/(track|album)\/([A-Za-z0-9]+)/;
const SHORT = "spotify.link";

function bad(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

function tooMany(retryAfter: number) {
  return Response.json(
    { error: `Too many lookups. Wait ${retryAfter} seconds and try again.` },
    { status: 429, headers: { "retry-after": String(retryAfter) } },
  );
}

function parseCode(text: string): CodeInput | null {
  const value = text.replace(/\s+/g, "").trim();
  if (isIsrc(value)) return { kind: "isrc", value: value.toUpperCase() };
  if (isUpc(value)) return { kind: "upc", value };
  return null;
}

/** A spotify.link short link redirects to the real track or album link. */
async function expand(input: string): Promise<string> {
  if (!input.includes(SHORT)) return input;
  try {
    const response = await fetch(input.startsWith("http") ? input : `https://${input}`, {
      redirect: "follow",
      signal: AbortSignal.timeout(12_000),
    });
    void response.body?.cancel();
    return response.url || input;
  } catch {
    return input;
  }
}

export async function GET(request: NextRequest) {
  const raw = (request.nextUrl.searchParams.get("url") ?? "").trim();
  if (!raw) return bad("Paste a Spotify link, an ISRC or a UPC.");

  const minute = take(`spotify:minute:${callerIp(request)}`, IP_LIMIT, IP_WINDOW);
  if (!minute.ok) return tooMany(minute.retryAfter);

  const hour = take("spotify:hour", HOUR_LIMIT, HOUR_WINDOW);
  if (!hour.ok) return tooMany(hour.retryAfter);

  const text = await expand(raw);
  const link = text.match(URI) ?? text.match(LINK);
  const code = link ? null : parseCode(text);
  if (!link && !code) return bad("Paste a Spotify track or album link, an ISRC or a UPC.");

  try {
    const answer = link
      ? await lookupByLink(link[1] as "track" | "album", link[2])
      : await lookupByCode(code!);
    return Response.json(answer);
  } catch (cause) {
    if (!(cause instanceof SpotifyError)) {
      return bad("The lookup did not work. Try again.", 502);
    }
    if (cause.kind === "rate_limited") {
      return Response.json(
        { error: cause.message },
        { status: 429, headers: { "retry-after": String(cause.retryAfter) } },
      );
    }
    return bad(cause.message, cause.kind === "not_found" ? 404 : cause.kind === "not_configured" ? 503 : 502);
  }
}
