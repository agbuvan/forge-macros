import { sql } from "@/lib/db";
import { hashPassword, verifyPasswordForLogin } from "@/lib/password";

export type AccountRow = {
  id: string;
  email: string | null;
  name: string | null;
  image: string | null;
  password_hash: string | null;
};

export async function findUserByEmail(
  email: string,
): Promise<AccountRow | null> {
  const rows = await sql<AccountRow>(
    `select id, email, name, image, password_hash
     from forge_users
     where lower(email) = lower($1)
     limit 1`,
    [email.trim()],
  );
  return rows[0] ?? null;
}

export async function createEmailAccount(input: {
  email: string;
  password: string;
  name?: string;
}): Promise<AccountRow> {
  const id = `email_${crypto.randomUUID()}`;
  const passwordHash = hashPassword(input.password);
  const name = (input.name?.trim() || input.email.split("@")[0]).slice(0, 80);
  await sql(
    `insert into forge_users (id, email, name, password_hash)
     values ($1, $2, $3, $4)`,
    [id, input.email.trim().toLowerCase(), name, passwordHash],
  );
  return {
    id,
    email: input.email.trim().toLowerCase(),
    name,
    image: null,
    password_hash: passwordHash,
  };
}

export async function authenticateEmail(
  email: string,
  password: string,
): Promise<AccountRow | null> {
  const user = await findUserByEmail(email);
  const ok = verifyPasswordForLogin(password, user?.password_hash);
  if (!ok || !user) return null;
  return user;
}
