"use client";

import { signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

interface ProviderStatus {
  configured: boolean;
  google: boolean;
  apple: boolean;
}

export function LoginView() {
  const [providers, setProviders] = useState<ProviderStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/providers")
      .then((r) => r.json())
      .then((data: ProviderStatus) => setProviders(data))
      .catch(() =>
        setProviders({ configured: false, google: false, apple: false }),
      );
  }, []);

  async function start(provider: "google" | "apple") {
    setError(null);
    try {
      await signIn(provider, { callbackUrl: "/" });
    } catch {
      setError("Could not start sign-in. Check provider credentials.");
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center px-5 py-10">
      <div className="forge-rise mb-10">
        <p className="font-[family-name:var(--font-display)] text-5xl font-semibold tracking-tight text-primary">
          Forge
        </p>
        <p className="mt-3 max-w-sm text-base leading-relaxed text-muted-foreground">
          Sign in to sync your food diary, weight trend, and adaptive calorie
          targets across devices.
        </p>
      </div>

      <div className="forge-rise forge-rise-delay-1 space-y-3 rounded-3xl border border-border/80 bg-white/75 p-5 shadow-sm backdrop-blur">
        {!providers && (
          <p className="text-sm text-muted-foreground">Loading sign-in…</p>
        )}

        {providers && !providers.configured && (
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              Sign-in with Google or Apple is optional. Until those keys are
              added, Forge runs on this device only (local storage). Your diary
              still works — cloud sync turns on after OAuth is configured.
            </p>
            <Button className="w-full" onClick={() => (window.location.href = "/")}>
              Continue offline
            </Button>
          </div>
        )}

        {providers?.google && (
          <Button
            className="w-full"
            size="lg"
            onClick={() => start("google")}
          >
            Continue with Google
          </Button>
        )}

        {providers?.apple && (
          <Button
            className="w-full"
            size="lg"
            variant="outline"
            onClick={() => start("apple")}
          >
            Continue with Apple
          </Button>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>

      <p className="forge-rise forge-rise-delay-2 mt-6 text-xs leading-relaxed text-muted-foreground">
        Forge stores your nutrition log, weigh-ins, custom foods, and targets in
        your account — not on someone else&apos;s phone cache.
      </p>
    </div>
  );
}
