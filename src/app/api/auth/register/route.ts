import {
  createEmailAccount,
  findUserByEmail,
} from "@/lib/accounts";
import { assertSameOriginMutation } from "@/lib/csrf";
import {
  isValidEmail,
  isValidPassword,
  passwordRequirementsMessage,
} from "@/lib/password";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createInitialState } from "@/lib/storage";
import { saveUserState } from "@/lib/user-state";

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const ip = clientIp(request);
  const limited = rateLimit(`register:${ip}`, 5, 15 * 60_000);
  if (limited) return limited;

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 4_096) {
    return Response.json({ error: "payload_too_large" }, { status: 413 });
  }

  let body: { email?: string; password?: string; name?: string };
  try {
    body = (await request.json()) as {
      email?: string;
      password?: string;
      name?: string;
    };
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 254);
  const password = String(body.password ?? "").slice(0, 128);
  const name = String(body.name ?? "").trim().slice(0, 80);

  if (!isValidEmail(email)) {
    return Response.json({ error: "invalid_email" }, { status: 400 });
  }
  if (!isValidPassword(password)) {
    return Response.json(
      {
        error: "invalid_password",
        message: passwordRequirementsMessage(),
      },
      { status: 400 },
    );
  }

  const emailLimited = rateLimit(`register-email:${email}`, 3, 60 * 60_000);
  if (emailLimited) return emailLimited;

  const existing = await findUserByEmail(email);
  if (existing) {
    // Generic message reduces account enumeration slightly while staying usable.
    return Response.json(
      {
        error: "email_taken",
        message: "Could not create that account. Try signing in instead.",
      },
      { status: 409 },
    );
  }

  const user = await createEmailAccount({ email, password, name });
  await saveUserState(user.id, createInitialState());

  return Response.json(
    { ok: true, user: { id: user.id, email: user.email, name: user.name } },
    {
      status: 201,
      headers: { "cache-control": "no-store" },
    },
  );
}
