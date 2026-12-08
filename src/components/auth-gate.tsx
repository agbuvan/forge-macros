"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, type ReactNode } from "react";
import { LoginView } from "@/components/login-view";
import {
  clearOfflineMode,
  enableOfflineMode,
  isOfflineMode,
} from "@/lib/offline-mode";

/**
 * Home used to boot straight into the diary (offline-first) and skipped login.
 * Now: signed-in users enter the app; everyone else sees login unless they
 * explicitly chose "Continue offline".
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const [offline, setOffline] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setOffline(isOfflineMode());
    setChecked(true);
  }, []);

  useEffect(() => {
    if (session?.user) {
      clearOfflineMode();
      setOffline(false);
    }
  }, [session]);

  if (status === "loading" || !checked) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-primary">
          Forge
        </p>
      </div>
    );
  }

  if (!session && !offline) {
    return (
      <LoginView
        onOffline={() => {
          enableOfflineMode();
          setOffline(true);
        }}
      />
    );
  }

  return <>{children}</>;
}
