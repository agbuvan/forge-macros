"use client";

import { ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { FoodLogger } from "@/components/food-logger";
import { MacroBars, MacroRings } from "@/components/macro-rings";
import { Button } from "@/components/ui/button";
import { formatDayLabel, shiftDate, todayKey } from "@/lib/dates";
import { formatKcal } from "@/lib/format";
import { mealEntries, mealTotals, useForge } from "@/lib/store";
import { goalLabel } from "@/lib/tdee";
import type { MealType } from "@/lib/types";

const MEALS: { id: MealType; label: string }[] = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snacks", label: "Snacks" },
];

export function TodayView() {
  const {
    state,
    selectedDate,
    setSelectedDate,
    dayIntake,
    targets,
    expenditure,
    removeDiaryEntry,
  } = useForge();
  const [loggerOpen, setLoggerOpen] = useState(false);
  const [defaultMeal, setDefaultMeal] = useState<MealType>("breakfast");

  const intake = dayIntake(selectedDate);
  const isToday = selectedDate === todayKey();

  function openLogger(meal: MealType) {
    setDefaultMeal(meal);
    setLoggerOpen(true);
  }

  return (
    <div className="space-y-6 pb-4 md:pb-0">
      <header className="forge-rise flex flex-wrap items-center justify-between gap-3 pt-2">
        <div>
          <p className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-primary md:hidden">
            Forge
          </p>
          <h1 className="hidden font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:block">
            Today
          </h1>
          <p className="text-sm text-muted-foreground">
            {goalLabel(state.profile)} · Exp {Math.round(expenditure)} kcal
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-border/80 bg-white/70 p-1 shadow-sm backdrop-blur">
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={() => setSelectedDate(shiftDate(selectedDate, -1))}
            aria-label="Previous day"
          >
            <ChevronLeft />
          </Button>
          <button
            type="button"
            className="min-w-24 px-2 text-sm font-medium"
            onClick={() => setSelectedDate(todayKey())}
          >
            {formatDayLabel(selectedDate)}
          </button>
          <Button
            size="icon-sm"
            variant="ghost"
            disabled={isToday}
            onClick={() => setSelectedDate(shiftDate(selectedDate, 1))}
            aria-label="Next day"
          >
            <ChevronRight />
          </Button>
        </div>
      </header>

      <div className="forge-today-grid">
        <section className="forge-rise forge-rise-delay-1 rounded-3xl border border-border/70 bg-white/75 p-5 shadow-sm backdrop-blur">
          <MacroRings intake={intake} targets={targets} />
          <div className="mt-2 text-center text-sm text-muted-foreground">
            {Math.round(intake.calories)} / {formatKcal(targets.calories)} target
          </div>
          <div className="mt-5">
            <MacroBars intake={intake} targets={targets} />
          </div>
        </section>

        <section className="forge-rise forge-rise-delay-2 forge-meal-grid">
          {MEALS.map((meal) => {
            const entries = mealEntries(state.diary, selectedDate, meal.id);
            const totals = mealTotals(entries);
            return (
              <div
                key={meal.id}
                className="rounded-2xl border border-border/70 bg-white/65 p-4 backdrop-blur"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="font-semibold">{meal.label}</h2>
                    <p className="text-xs text-muted-foreground">
                      {entries.length === 0
                        ? "Nothing logged"
                        : `${Math.round(totals.calories)} kcal · P ${Math.round(totals.protein)} · C ${Math.round(totals.carbs)} · F ${Math.round(totals.fat)}`}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => openLogger(meal.id)}
                  >
                    <Plus />
                    Add
                  </Button>
                </div>
                <div className="space-y-2">
                  {entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start gap-3 rounded-xl bg-secondary/40 px-3 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {entry.foodName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {entry.servings} × {entry.servingLabel}
                        </p>
                      </div>
                      <div className="text-right text-xs">
                        <p className="font-medium">
                          {Math.round(entry.macros.calories)}
                        </p>
                        <p className="text-muted-foreground">
                          {Math.round(entry.macros.protein)}p
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Remove"
                        className="rounded-md p-1 text-muted-foreground hover:bg-white hover:text-destructive"
                        onClick={() => removeDiaryEntry(entry.id)}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      </div>

      <FoodLogger
        open={loggerOpen}
        onOpenChange={setLoggerOpen}
        defaultMeal={defaultMeal}
      />
    </div>
  );
}
