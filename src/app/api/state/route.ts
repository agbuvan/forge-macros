import { auth } from "@/auth";
import { assertSameOriginMutation } from "@/lib/csrf";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { sanitizeAppState } from "@/lib/validate-state";
import { loadUserState, saveUserState } from "@/lib/user-state";

export async function GET(request: Request) {
  const limited = rateLimit(`state-get:${clientIp(request)}`, 120, 60_000);
  if (limited) return limited;

  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const state = await loadUserState(session.user.id);
  return Response.json(
    {
      state,
      user: {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
      },
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function PUT(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const limited = rateLimit(`state-put:${clientIp(request)}`, 60, 60_000);
  if (limited) return limited;

  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 900_000) {
    return Response.json({ error: "payload_too_large" }, { status: 413 });
  }

  let body: { state?: unknown };
  try {
    body = (await request.json()) as { state?: unknown };
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const sanitized = sanitizeAppState(body.state);
  if ("error" in sanitized) {
    return Response.json({ error: sanitized.error }, { status: 413 });
  }

  await saveUserState(session.user.id, sanitized);
  return Response.json(
    { ok: true },
    { headers: { "cache-control": "private, no-store" } },
  );
}
