import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { AuthGate } from "@/components/auth-gate";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center">
          <p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-primary">
            Forge
          </p>
        </div>
      }
    >
      <AuthGate>
        <AppShell />
      </AuthGate>
    </Suspense>
  );
}
