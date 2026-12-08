import {
  createEmailAccount,
  findUserByEmail,
} from "@/lib/accounts";
import { assertSameOriginMutation } from "@/lib/csrf";
import { isValidEmail, isValidPassword } from "@/lib/password";
import { createInitialState } from "@/lib/storage";
import { saveUserState } from "@/lib/user-state";

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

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

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const name = String(body.name ?? "").trim();

  if (!isValidEmail(email)) {
    return Response.json({ error: "invalid_email" }, { status: 400 });
  }
  if (!isValidPassword(password)) {
    return Response.json(
      { error: "invalid_password", message: "Password must be 8–128 characters." },
      { status: 400 },
    );
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    return Response.json({ error: "email_taken" }, { status: 409 });
  }

  const user = await createEmailAccount({ email, password, name });
  await saveUserState(user.id, createInitialState());

  return Response.json(
    { ok: true, user: { id: user.id, email: user.email, name: user.name } },
    { status: 201 },
  );
}
