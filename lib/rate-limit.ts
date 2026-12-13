/**
 * Small in-memory limiter. It keeps one counter per key and window.
 * One server process has one set of counters. Enough to protect one API key on one instance.
 */

type Bucket = { count: number; reset: number };

const buckets = new Map<string, Bucket>();
const MAX_KEYS = 5_000;

export type Limit = {
  ok: boolean;
  remaining: number;
  retryAfter: number;
};

export function take(key: string, limit: number, windowMs: number): Limit {
  const now = Date.now();
  if (buckets.size >= MAX_KEYS) sweep(now);

  let bucket = buckets.get(key);
  if (!bucket || now >= bucket.reset) {
    bucket = { count: 0, reset: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;
  return {
    ok: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
    retryAfter: Math.max(1, Math.ceil((bucket.reset - now) / 1000)),
  };
}

function sweep(now: number) {
  for (const [key, bucket] of buckets) {
    if (now >= bucket.reset) buckets.delete(key);
  }
  if (buckets.size >= MAX_KEYS) buckets.clear();
}

/** The caller address from the proxy headers, or "local" when there is none. */
export function callerIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  if (first) return first;
  return request.headers.get("x-real-ip")?.trim() || "local";
}
