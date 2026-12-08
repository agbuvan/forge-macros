/**
 * Refuse cross-site state-changing requests.
 * - If Sec-Fetch-Site is present: allow only same-origin or none.
 * - If Sec-Fetch-Site is missing: refuse when Origin is missing or "null"
 *   (do not compare Origin to Host — proxies break that check).
 */
export function assertSameOriginMutation(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site != null) {
    if (site !== "same-origin" && site !== "none") {
      return Response.json(
        { error: "Cross-site request blocked" },
        { status: 403, headers: { "cache-control": "no-store" } },
      );
    }
    return null;
  }

  const origin = request.headers.get("origin");
  if (origin == null || origin === "null" || origin === "") {
    return Response.json(
      { error: "Cross-site request blocked" },
      { status: 403, headers: { "cache-control": "no-store" } },
    );
  }
  return null;
}
