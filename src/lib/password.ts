import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEYLEN = 64;
const SCRYPT = { N: 16384, r: 8, p: 1 } as const;

/** Fixed dummy hash so missing users still pay scrypt cost (timing). */
const DUMMY_HASH = (() => {
  const salt = "0".repeat(32);
  const hash = scryptSync("forge-timing-dummy", salt, KEYLEN, SCRYPT).toString(
    "hex",
  );
  return `${salt}:${hash}`;
})();

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, KEYLEN, SCRYPT).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  try {
    const next = scryptSync(password, salt, KEYLEN, SCRYPT);
    const prev = Buffer.from(hash, "hex");
    if (prev.length !== next.length) return false;
    return timingSafeEqual(prev, next);
  } catch {
    return false;
  }
}

/** Verify password; if user missing, still run a dummy verify. */
export function verifyPasswordForLogin(
  password: string,
  stored: string | null | undefined,
): boolean {
  const ok = verifyPassword(password, stored || DUMMY_HASH);
  return Boolean(stored) && ok;
}

export function isValidEmail(email: string): boolean {
  if (email.length < 5 || email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPassword(password: string): boolean {
  if (password.length < 10 || password.length > 128) return false;
  // At least one letter and one number; reject common whitespace-only tricks
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return false;
  if (/\s/.test(password)) return false;
  return true;
}

export function passwordRequirementsMessage(): string {
  return "Password must be 10–128 characters, include a letter and a number, and have no spaces.";
}

export function isValidPersonName(value: string): boolean {
  const name = value.trim();
  if (name.length < 1 || name.length > 40) return false;
  // Letters, spaces, apostrophes, hyphens — no digits/symbols
  return /^[\p{L}][\p{L}\s'.-]*$/u.test(name);
}
