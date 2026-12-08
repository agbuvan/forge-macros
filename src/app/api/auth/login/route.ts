import { signIn } from "@/auth";
import { assertSameOriginMutation } from "@/lib/csrf";
import { isValidEmail } from "@/lib/password";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/**
 * Rate-limited email/password sign-in entrypoint.
 * Uses Auth.js signIn under the hood so cookies are set correctly.
 */
export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const ip = clientIp(request);
  const limited = rateLimit(`login:${ip}`, 10, 15 * 60_000);
  if (limited) return limited;

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 4_096) {
    return Response.json({ error: "payload_too_large" }, { status: 413 });
  }

  let body: { email?: string; password?: string };
  try {
    body = (await request.json()) as { email?: string; password?: string };
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 254);
  const password = String(body.password ?? "").slice(0, 128);

  if (!isValidEmail(email) || password.length < 1) {
    return Response.json({ error: "invalid_credentials" }, { status: 400 });
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch (error) {
    const type =
      error && typeof error === "object" && "type" in error
        ? String((error as { type?: unknown }).type)
        : "";
    const digest =
      error && typeof error === "object" && "digest" in error
        ? String((error as { digest?: unknown }).digest)
        : "";

    // Some Auth.js versions signal success via NEXT_REDIRECT even with redirect:false.
    if (digest.startsWith("NEXT_REDIRECT")) {
      return Response.json(
        { ok: true },
        { headers: { "cache-control": "no-store" } },
      );
    }

    if (type && type !== "CredentialsSignin" && type !== "CallbackRouteError") {
      throw error;
    }

    const failLimited = rateLimit(`login-fail:${ip}:${email}`, 8, 15 * 60_000);
    if (failLimited) return failLimited;
    return Response.json({ error: "invalid_credentials" }, { status: 401 });
  }

  return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
