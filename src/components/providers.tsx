"use client";

import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";
import { ForgeProvider } from "@/lib/store";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ForgeProvider>{children}</ForgeProvider>
    </SessionProvider>
  );
}
