import { appleEnabled, googleEnabled, oauthConfigured } from "@/lib/auth-config";

export async function GET() {
  return Response.json({
    configured: oauthConfigured(),
    google: googleEnabled(),
    apple: appleEnabled(),
  });
}
