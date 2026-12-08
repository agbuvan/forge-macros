type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

function prune(now: number) {
  if (buckets.size < 5000) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

/**
 * Simple in-memory sliding window limiter (per server instance).
 * Returns null if allowed, or a 429 Response.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Response | null {
  const now = Date.now();
  prune(now);
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }
  current.count += 1;
  if (current.count > limit) {
    const retry = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    return Response.json(
      { error: "rate_limited", message: "Too many attempts. Try again later." },
      {
        status: 429,
        headers: {
          "retry-after": String(retry),
          "cache-control": "no-store",
        },
      },
    );
  }
  return null;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first && /^[\w.:]+$/.test(first)) return first;
  }
  const real = request.headers.get("x-real-ip")?.trim();
  if (real && /^[\w.:]+$/.test(real)) return real;
  return "unknown";
}
