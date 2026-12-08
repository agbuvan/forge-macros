"use client";

import {
  ChartLine,
  CirclePlus,
  Scale,
  Settings2,
  UtensilsCrossed,
} from "lucide-react";
import { useEffect, useState } from "react";
import { FoodLogger } from "@/components/food-logger";
import { Onboarding } from "@/components/onboarding";
import { ProgressView } from "@/components/progress-view";
import { SettingsView } from "@/components/settings-view";
import { TodayView } from "@/components/today-view";
import { WeightView } from "@/components/weight-view";
import { useForge } from "@/lib/store";

export function AppShell() {
  const { ready, state, activeTab, setActiveTab } = useForge();
  const [quickLogOpen, setQuickLogOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-primary">
          Forge
        </p>
      </div>
    );
  }

  if (!state.profile.onboardingComplete) {
    return <Onboarding />;
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 pt-4">
      <main className="flex-1">
        {activeTab === "today" && <TodayView />}
        {activeTab === "progress" && <ProgressView />}
        {activeTab === "weight" && <WeightView />}
        {activeTab === "more" && <SettingsView />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-lg items-end justify-between px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
          <NavButton
            label="Today"
            active={activeTab === "today"}
            onClick={() => setActiveTab("today")}
            icon={<UtensilsCrossed className="size-5" />}
          />
          <NavButton
            label="Progress"
            active={activeTab === "progress"}
            onClick={() => setActiveTab("progress")}
            icon={<ChartLine className="size-5" />}
          />
          <button
            type="button"
            aria-label="Quick add food"
            onClick={() => setQuickLogOpen(true)}
            className="-mt-6 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition hover:scale-105 active:scale-95"
          >
            <CirclePlus className="size-7" />
          </button>
          <NavButton
            label="Weight"
            active={activeTab === "weight"}
            onClick={() => setActiveTab("weight")}
            icon={<Scale className="size-5" />}
          />
          <NavButton
            label="More"
            active={activeTab === "more"}
            onClick={() => setActiveTab("more")}
            icon={<Settings2 className="size-5" />}
          />
        </div>
      </nav>

      <FoodLogger open={quickLogOpen} onOpenChange={setQuickLogOpen} />
    </div>
  );
}

function NavButton({
  label,
  active,
  onClick,
  icon,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-16 flex-col items-center gap-1 rounded-xl px-1 py-1 text-[11px] font-medium transition ${
        active ? "text-primary" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
