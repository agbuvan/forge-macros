export function authSecret(): string {
  const secret =
    process.env.AUTH_SECRET?.trim() || process.env.NEXTAUTH_SECRET?.trim() || "";

  // Prefer failing closed in production when the secret is missing/weak.
  // During `next build` without env, fall back so the compile can finish;
  // runtime on Vercel always has AUTH_SECRET set.
  if (
    process.env.NODE_ENV === "production" &&
    process.env.VERCEL === "1" &&
    (!secret || secret === "forge-dev-secret-change-me" || secret.length < 32)
  ) {
    throw new Error(
      "AUTH_SECRET must be set to a strong random value (≥32 chars) in production.",
    );
  }

  return secret || "forge-dev-secret-change-me";
}

export function googleEnabled(): boolean {
  return Boolean(
    process.env.AUTH_GOOGLE_ID?.trim() &&
      process.env.AUTH_GOOGLE_SECRET?.trim(),
  );
}

export function oauthConfigured(): boolean {
  return googleEnabled();
}
