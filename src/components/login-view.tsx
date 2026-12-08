"use client";

import { signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { enableOfflineMode } from "@/lib/offline-mode";

interface ProviderStatus {
  configured: boolean;
  email: boolean;
  google: boolean;
}

export function LoginView({ onOffline }: { onOffline?: () => void }) {
  const [providers, setProviders] = useState<ProviderStatus | null>(null);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/auth/providers")
      .then((r) => r.json())
      .then((data: ProviderStatus) => setProviders(data))
      .catch(() =>
        setProviders({ configured: true, email: true, google: false }),
      );
  }, []);

  async function submitEmail(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email, password, firstName, lastName }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as {
            error?: string;
            message?: string;
          };
          if (res.status === 429) {
            setError("Too many attempts. Wait a few minutes and try again.");
          } else if (data.error === "email_taken") {
            setError("Could not create that account. Try signing in instead.");
          } else if (
            data.error === "invalid_first_name" ||
            data.error === "invalid_last_name"
          ) {
            setError(data.message || "Enter a valid first and last name.");
          } else if (data.error === "invalid_password") {
            setError(
              data.message ||
                "Password must be 10+ characters with a letter and a number.",
            );
          } else if (data.error === "invalid_email") {
            setError("Enter a valid email address.");
          } else {
            setError("Could not create account.");
          }
          return;
        }
      }

      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!loginRes.ok) {
        if (loginRes.status === 429) {
          setError("Too many attempts. Wait a few minutes and try again.");
        } else {
          setError(
            mode === "signin"
              ? "Wrong email or password."
              : "Account created, but sign-in failed. Try signing in.",
          );
        }
        return;
      }
      window.location.href = "/";
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function startGoogle() {
    setError(null);
    try {
      await signIn("google", { callbackUrl: "/" });
    } catch {
      setError("Could not start Google sign-in.");
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-start gap-6 px-4 py-6 sm:px-5 sm:py-8 md:min-h-dvh md:grid-cols-[minmax(0,1.05fr)_minmax(18rem,0.95fr)] md:items-center md:gap-10 md:py-10">
      <div className="forge-rise md:pr-4">
        <p className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-primary sm:text-5xl md:text-6xl">
          Forge
        </p>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base md:text-lg">
          Sign in to sync your diary and weight across devices. Offline stays on
          this device only — choose it deliberately below.
        </p>
      </div>

      <div className="forge-rise forge-rise-delay-1 space-y-3 rounded-3xl border border-border/80 bg-white/75 p-4 shadow-sm backdrop-blur sm:space-y-4 sm:p-5">
        <div className="flex gap-2">
          <button
            type="button"
            className={`flex-1 rounded-xl px-3 py-2 text-sm font-medium ${
              mode === "signin"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground"
            }`}
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            className={`flex-1 rounded-xl px-3 py-2 text-sm font-medium ${
              mode === "signup"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground"
            }`}
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
          >
            Create account
          </button>
        </div>

        <form className="space-y-3" onSubmit={submitEmail}>
          {mode === "signup" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="firstName">First name</Label>
                <Input
                  id="firstName"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Alex"
                  autoComplete="given-name"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lastName">Last name</Label>
                <Input
                  id="lastName"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Rivera"
                  autoComplete="family-name"
                />
              </div>
            </div>
          )}
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="10+ chars, letter + number"
              minLength={10}
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
            />
          </div>
          <Button className="w-full" size="lg" type="submit" disabled={busy}>
            {busy
              ? "Working…"
              : mode === "signup"
                ? "Create Forge account"
                : "Sign in"}
          </Button>
        </form>

        {providers?.google && (
          <>
            <div className="relative py-1 text-center text-xs text-muted-foreground">
              <span className="bg-white/75 px-2">or</span>
            </div>
            <Button
              className="w-full"
              size="lg"
              variant="outline"
              type="button"
              onClick={startGoogle}
            >
              Continue with Google
            </Button>
          </>
        )}

        <Button
          className="w-full"
          variant="ghost"
          type="button"
          onClick={() => {
            if (onOffline) {
              onOffline();
              return;
            }
            enableOfflineMode();
            window.location.href = "/";
          }}
        >
          Continue offline
        </Button>

        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>

      <p className="forge-rise forge-rise-delay-2 text-xs leading-relaxed text-muted-foreground md:col-span-2">
        Signed-in data syncs to your Forge account. Offline mode keeps everything
        on this device only.
      </p>
    </div>
  );
}
