export type Pair = { key: string; value: string };

export type RequestSpec = {
  method: string;
  url: string;
  params: Pair[];
  headers: Pair[];
  body: string;
};

export type RequestResult = {
  status: number;
  statusText: string;
  headers: Pair[];
  body: string;
  elapsed: number;
  bytes: number;
  url: string;
  contentType: string;
};

export const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"] as const;

export function activePairs(pairs: Pair[]): Pair[] {
  return pairs.filter((pair) => pair.key.trim() !== "");
}

export function buildUrl(url: string, params: Pair[]): string {
  const trimmed = url.trim();
  if (!trimmed) throw new Error("Enter a URL");
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("Enter a complete URL that starts with http:// or https://");
  }
  for (const pair of activePairs(params)) parsed.searchParams.append(pair.key.trim(), pair.value);
  return parsed.toString();
}

function bodyAllowed(method: string): boolean {
  return method !== "GET" && method !== "HEAD";
}

function prettyBody(body: string, contentType: string): string {
  if (!contentType.toLowerCase().includes("json")) return body;
  try {
    return JSON.stringify(JSON.parse(body), null, 2);
  } catch {
    return body;
  }
}

export async function sendRequest(spec: RequestSpec): Promise<RequestResult> {
  const url = buildUrl(spec.url, spec.params);
  const headers = new Headers();
  for (const pair of activePairs(spec.headers)) headers.set(pair.key.trim(), pair.value);
  const started = performance.now();

  const response = await fetch(url, {
    method: spec.method,
    headers,
    body: bodyAllowed(spec.method) && spec.body ? spec.body : undefined,
    redirect: "follow",
  });

  const buffer = await response.arrayBuffer();
  const contentType = response.headers.get("content-type") ?? "";
  const text = new TextDecoder().decode(buffer);
  const shown = text.length > 200_000 ? `${text.slice(0, 200_000)}\n\n[body cut at 200,000 characters]` : text;
  const responseHeaders: Pair[] = [];
  response.headers.forEach((value, key) => responseHeaders.push({ key, value }));

  return {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
    body: prettyBody(shown, contentType),
    elapsed: performance.now() - started,
    bytes: buffer.byteLength,
    url: response.url || url,
    contentType,
  };
}

const quote = (value: string) => `'${value.replace(/'/g, `'\\''`)}'`;

export function toCurl(spec: RequestSpec): string {
  let url: string;
  try {
    url = buildUrl(spec.url, spec.params);
  } catch {
    url = spec.url.trim();
  }
  const parts = [`curl -X ${spec.method} ${quote(url)}`];
  for (const pair of activePairs(spec.headers)) {
    parts.push(`  -H ${quote(`${pair.key.trim()}: ${pair.value}`)}`);
  }
  if (bodyAllowed(spec.method) && spec.body) parts.push(`  --data-raw ${quote(spec.body)}`);
  return parts.join(" \\\n");
}
