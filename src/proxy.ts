import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Lightweight rate limit for Auth.js callback/signin POSTs so callers
 * cannot bypass the dedicated /api/auth/login limiter.
 */
const edgeBuckets = new Map<string, { count: number; resetAt: number }>();

function edgeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): NextResponse | null {
  const now = Date.now();
  const current = edgeBuckets.get(key);
  if (!current || current.resetAt <= now) {
    edgeBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }
  current.count += 1;
  if (current.count > limit) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: {
          "retry-after": String(
            Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
          ),
          "cache-control": "no-store",
        },
      },
    );
  }
  return null;
}

function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  return request.headers.get("x-real-ip")?.slice(0, 64) || "unknown";
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    request.method === "POST" &&
    (pathname.startsWith("/api/auth/callback") ||
      pathname.startsWith("/api/auth/signin") ||
      pathname === "/api/auth/session")
  ) {
    const limited = edgeRateLimit(
      `auth-edge:${clientIp(request)}`,
      30,
      15 * 60_000,
    );
    if (limited) return limited;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/auth/:path*"],
};
