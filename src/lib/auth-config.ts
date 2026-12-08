export function authSecret(): string {
  return (
    process.env.AUTH_SECRET?.trim() ||
    process.env.NEXTAUTH_SECRET?.trim() ||
    "forge-dev-secret-change-me"
  );
}

export function googleEnabled(): boolean {
  return Boolean(
    process.env.AUTH_GOOGLE_ID?.trim() &&
      process.env.AUTH_GOOGLE_SECRET?.trim(),
  );
}

export function appleEnabled(): boolean {
  return Boolean(
    process.env.AUTH_APPLE_ID?.trim() && process.env.AUTH_APPLE_SECRET?.trim(),
  );
}

/** True when at least one OAuth provider is configured */
export function oauthConfigured(): boolean {
  return googleEnabled() || appleEnabled();
}
