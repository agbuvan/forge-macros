const STORAGE_KEY = "forge-offline-mode";
const COOKIE = "forge_offline";

export function isOfflineMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (window.localStorage.getItem(STORAGE_KEY) === "1") return true;
  } catch {
    // ignore
  }
  return document.cookie
    .split(";")
    .some((part) => part.trim() === `${COOKIE}=1`);
}

export function enableOfflineMode(): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // ignore
  }
  document.cookie = `${COOKIE}=1; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

export function clearOfflineMode(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  document.cookie = `${COOKIE}=; path=/; max-age=0; samesite=lax`;
}
