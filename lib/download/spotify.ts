/**
 * Spotify Web API client. SERVER ONLY.
 * It reads the client secret from the environment, so never import it into a component.
 * The secret, the token and the auth header stay in this file and never go to the browser.
 */

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const API_URL = "https://api.spotify.com/v1";
const CACHE_TTL = 10 * 60 * 1000;
const CACHE_MAX = 500;

export type SpotifyMatch = {
  code: string;
  /** What the code is: "ISRC", "UPC" or "Album UPC". */
  label: string;
};

export type SpotifyAnswer = {
  kind: "track" | "album";
  title: string;
  artist: string;
  matches: SpotifyMatch[];
};

export type CodeInput = { kind: "isrc" | "upc"; value: string };

export type SpotifyErrorKind = "not_configured" | "not_found" | "rate_limited" | "unavailable";

export class SpotifyError extends Error {
  kind: SpotifyErrorKind;
  retryAfter: number;

  constructor(kind: SpotifyErrorKind, message: string, retryAfter = 0) {
    super(message);
    this.name = "SpotifyError";
    this.kind = kind;
    this.retryAfter = retryAfter;
  }
}

type TrackBody = {
  name?: string;
  artists?: { name?: string }[];
  album?: { id?: string };
  external_ids?: { isrc?: string };
};

type AlbumBody = {
  name?: string;
  artists?: { name?: string }[];
  external_ids?: { upc?: string };
};

type SearchBody = {
  tracks?: { items?: TrackBody[] };
  albums?: { items?: AlbumBody[] };
};

/** ISRC: two country letters, three owner letters or digits, seven digits. */
export function isIsrc(value: string): boolean {
  return /^[A-Za-z]{2}[A-Za-z0-9]{3}\d{7}$/.test(value.trim());
}

/** UPC, EAN or GTIN: 12 to 14 digits. */
export function isUpc(value: string): boolean {
  return /^\d{12,14}$/.test(value.trim());
}

let token: { value: string; expires: number } | null = null;
let inflight: Promise<string> | null = null;

async function getToken(): Promise<string> {
  if (token && Date.now() < token.expires) return token.value;
  if (inflight) return inflight;

  inflight = requestToken();
  try {
    return await inflight;
  } finally {
    inflight = null;
  }
}

async function requestToken(): Promise<string> {
  const id = process.env.SPOTIFY_CLIENT_ID?.trim();
  const secret = process.env.SPOTIFY_CLIENT_SECRET?.trim();
  if (!id || !secret) {
    throw new SpotifyError("not_configured", "The Spotify lookup is not set up on this server.");
  }

  let response: Response;
  try {
    response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: {
        authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new SpotifyError("unavailable", "Spotify did not answer. Try again in a moment.");
  }

  if (response.status === 400 || response.status === 401) {
    void response.body?.cancel();
    // Do not repeat the response text: it can name the credential problem.
    throw new SpotifyError("not_configured", "The Spotify lookup is not set up on this server.");
  }

  if (response.status === 429) {
    void response.body?.cancel();
    const wait = Number(response.headers.get("retry-after") ?? "0") || 60;
    throw new SpotifyError("rate_limited", `Spotify asked to wait ${wait} seconds. Try again soon.`, wait);
  }

  if (!response.ok) {
    void response.body?.cancel();
    throw new SpotifyError("unavailable", "Spotify did not answer. Try again in a moment.");
  }

  const data = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) {
    throw new SpotifyError("not_configured", "The Spotify lookup is not set up on this server.");
  }

  token = {
    value: data.access_token,
    expires: Date.now() + Math.max(60, (data.expires_in ?? 3600) - 60) * 1000,
  };
  return token.value;
}

async function api<T>(path: string, retry = true): Promise<T> {
  const current = await getToken();

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { authorization: `Bearer ${current}`, accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new SpotifyError("unavailable", "Spotify did not answer. Try again in a moment.");
  }

  // The token can expire early. Drop it and ask again once.
  if (response.status === 401 && retry) {
    void response.body?.cancel();
    token = null;
    return api<T>(path, false);
  }

  if (response.status === 404) {
    void response.body?.cancel();
    throw new SpotifyError("not_found", "Spotify has no record of that link.");
  }

  if (response.status === 429) {
    void response.body?.cancel();
    const wait = Number(response.headers.get("retry-after") ?? "0") || 30;
    throw new SpotifyError("rate_limited", `Spotify asked to wait ${wait} seconds. Try again soon.`, wait);
  }

  if (!response.ok) {
    void response.body?.cancel();
    throw new SpotifyError("unavailable", "Spotify did not answer. Try again in a moment.");
  }

  return (await response.json()) as T;
}

const cache = new Map<string, { at: number; value: unknown }>();

/** A repeated lookup of the same link or code costs no API call. */
async function memo<T>(key: string, run: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at <= CACHE_TTL) return hit.value as T;
  if (hit) cache.delete(key);

  const value = await run();
  if (cache.size >= CACHE_MAX) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(key, { at: Date.now(), value });
  return value;
}

function names(artists?: { name?: string }[]): string {
  return (artists ?? [])
    .map((artist) => artist.name ?? "")
    .filter(Boolean)
    .join(", ");
}

function match(value: string | undefined, label: string): SpotifyMatch[] {
  const code = (value ?? "").trim();
  return code ? [{ code, label }] : [];
}

/** The UPC of an album. A track shares it, so it is cached under the album id. */
function albumUpc(id: string): Promise<string> {
  return memo(`upc:${id}`, async () => {
    const album = await api<AlbumBody>(`/albums/${encodeURIComponent(id)}`);
    return (album.external_ids?.upc ?? "").trim();
  });
}

async function trackAnswer(track: TrackBody): Promise<SpotifyAnswer> {
  const upc = track.album?.id ? await albumUpc(track.album.id) : "";
  return {
    kind: "track",
    title: track.name ?? "",
    artist: names(track.artists),
    matches: [...match(track.external_ids?.isrc?.toUpperCase(), "ISRC"), ...match(upc, "Album UPC")],
  };
}

function albumAnswer(album: AlbumBody, fallbackCode = ""): SpotifyAnswer {
  return {
    kind: "album",
    title: album.name ?? "",
    artist: names(album.artists),
    matches: match(album.external_ids?.upc || fallbackCode, "UPC"),
  };
}

export async function lookupByLink(kind: "track" | "album", id: string): Promise<SpotifyAnswer> {
  return memo(`${kind}:${id}`, async () =>
    kind === "album"
      ? albumAnswer(await api<AlbumBody>(`/albums/${encodeURIComponent(id)}`))
      : trackAnswer(await api<TrackBody>(`/tracks/${encodeURIComponent(id)}`)),
  );
}

/** A track by ISRC, or an album by UPC, found with the Spotify search endpoint. */
export async function lookupByCode(input: CodeInput): Promise<SpotifyAnswer> {
  return memo(`code:${input.kind}:${input.value}`, async () => {
    const type = input.kind === "isrc" ? "track" : "album";
    const body = await api<SearchBody>(
      `/search?q=${encodeURIComponent(`${input.kind}:${input.value}`)}&type=${type}&limit=1`,
    );

    if (type === "track") {
      const track = body.tracks?.items?.[0];
      if (!track) throw new SpotifyError("not_found", "Spotify has no track with that ISRC.");
      return trackAnswer(track);
    }

    const album = body.albums?.items?.[0];
    if (!album) throw new SpotifyError("not_found", "Spotify has no album with that UPC.");
    return albumAnswer(album, input.value);
  });
}
