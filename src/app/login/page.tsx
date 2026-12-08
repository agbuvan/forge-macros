import { Suspense } from "react";
import { LoginView } from "@/components/login-view";

export default function LoginPage() {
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
      <LoginView />
    </Suspense>
  );
}
