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

type TabId = "today" | "progress" | "weight" | "more";

const TABS: {
  id: TabId;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "today",
    label: "Today",
    icon: <UtensilsCrossed className="size-5" />,
  },
  {
    id: "progress",
    label: "Progress",
    icon: <ChartLine className="size-5" />,
  },
  {
    id: "weight",
    label: "Weight",
    icon: <Scale className="size-5" />,
  },
  {
    id: "more",
    label: "More",
    icon: <Settings2 className="size-5" />,
  },
];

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
    return (
      <div className="forge-app-frame">
        <Onboarding />
      </div>
    );
  }

  return (
    <div className="forge-app-shell">
      <aside className="forge-sidebar" aria-label="Primary">
        <div className="forge-sidebar-brand">
          <p className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-primary">
            Forge
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Adaptive macros
          </p>
        </div>
        <nav className="forge-sidebar-nav">
          {TABS.map((tab) => (
            <NavButton
              key={tab.id}
              label={tab.label}
              active={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              icon={tab.icon}
              layout="side"
            />
          ))}
        </nav>
        <button
          type="button"
          onClick={() => setQuickLogOpen(true)}
          className="mt-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:brightness-105"
        >
          <CirclePlus className="size-5" />
          Log food
        </button>
      </aside>

      <main className="forge-main">
        <div className="forge-main-inner">
          {activeTab === "today" && <TodayView />}
          {activeTab === "progress" && <ProgressView />}
          {activeTab === "weight" && <WeightView />}
          {activeTab === "more" && <SettingsView />}
        </div>
      </main>

      <nav
        className="forge-mobile-nav"
        aria-label="Primary mobile"
      >
        <div className="forge-mobile-nav-inner">
          {TABS.slice(0, 2).map((tab) => (
            <NavButton
              key={tab.id}
              label={tab.label}
              active={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              icon={tab.icon}
              layout="bottom"
            />
          ))}
          <button
            type="button"
            aria-label="Quick add food"
            onClick={() => setQuickLogOpen(true)}
            className="-mt-6 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition hover:scale-105 active:scale-95"
          >
            <CirclePlus className="size-7" />
          </button>
          {TABS.slice(2).map((tab) => (
            <NavButton
              key={tab.id}
              label={tab.label}
              active={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              icon={tab.icon}
              layout="bottom"
            />
          ))}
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
  layout,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  layout: "bottom" | "side";
}) {
  if (layout === "side") {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition ${
          active
            ? "bg-primary text-primary-foreground shadow-sm"
            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
        }`}
      >
        {icon}
        {label}
      </button>
    );
  }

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
