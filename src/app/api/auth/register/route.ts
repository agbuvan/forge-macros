import { createEmailAccount, findUserByEmail } from "@/lib/accounts";
import { assertSameOriginMutation } from "@/lib/csrf";
import {
  isValidEmail,
  isValidPassword,
  isValidPersonName,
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
  if (contentLength > 8_192) {
    return Response.json({ error: "payload_too_large" }, { status: 413 });
  }

  let body: {
    email?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 254);
  const password = String(body.password ?? "").slice(0, 128);
  const firstName = String(body.firstName ?? "").trim().slice(0, 40);
  const lastName = String(body.lastName ?? "").trim().slice(0, 40);

  if (!isValidPersonName(firstName)) {
    return Response.json(
      {
        error: "invalid_first_name",
        message: "Enter a valid first name.",
      },
      { status: 400 },
    );
  }
  if (!isValidPersonName(lastName)) {
    return Response.json(
      {
        error: "invalid_last_name",
        message: "Enter a valid last name.",
      },
      { status: 400 },
    );
  }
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

  const existingEmail = await findUserByEmail(email);
  if (existingEmail) {
    return Response.json(
      {
        error: "email_taken",
        message: "Could not create that account. Try signing in instead.",
      },
      { status: 409 },
    );
  }

  const user = await createEmailAccount({
    email,
    password,
    firstName,
    lastName,
  });

  const initial = createInitialState();
  initial.profile.name = `${firstName} ${lastName}`.trim();
  await saveUserState(user.id, initial);

  return Response.json(
    {
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        firstName: user.first_name,
        lastName: user.last_name,
      },
    },
    {
      status: 201,
      headers: { "cache-control": "no-store" },
    },
  );
}
