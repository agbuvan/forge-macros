import { googleEnabled } from "@/lib/auth-config";

export async function GET() {
  return Response.json(
    {
      email: true,
      google: googleEnabled(),
      configured: true,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
