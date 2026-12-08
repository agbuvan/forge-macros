import { auth } from "@/auth";
import { assertSameOriginMutation } from "@/lib/csrf";
import { createInitialState } from "@/lib/storage";
import type { AppState } from "@/lib/types";
import { loadUserState, saveUserState } from "@/lib/user-state";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const state = await loadUserState(session.user.id);
  return Response.json(
    { state, user: { id: session.user.id, email: session.user.email, name: session.user.name } },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function PUT(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: { state?: AppState };
  try {
    body = (await request.json()) as { state?: AppState };
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const state = body.state ?? createInitialState();
  await saveUserState(session.user.id, state);
  return Response.json({ ok: true }, { headers: { "cache-control": "private, no-store" } });
}
