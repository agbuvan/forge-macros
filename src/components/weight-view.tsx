"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { todayKey } from "@/lib/dates";
import {
  displayWeight,
  formatWeight,
  kgFromInput,
} from "@/lib/format";
import { useForge } from "@/lib/store";

export function WeightView() {
  const {
    state,
    logWeight,
    removeWeight,
    currentWeightKg,
    trendWeightKg,
  } = useForge();
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");

  const sorted = [...state.weights].sort((a, b) =>
    b.date.localeCompare(a.date),
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(value);
    if (!n || n <= 0) return;
    logWeight(kgFromInput(n, state.profile.units), todayKey(), note.trim() || undefined);
    setValue("");
    setNote("");
  }

  return (
    <div className="space-y-6 pb-4 md:pb-0">
      <header className="forge-rise pt-2">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
          Weight
        </h1>
        <p className="text-sm text-muted-foreground">
          Daily scale weight powers your adaptive expenditure estimate
        </p>
      </header>

      <section className="forge-rise forge-rise-delay-1 forge-stats-grid">
        <div className="rounded-2xl border border-border/70 bg-white/70 p-4 backdrop-blur sm:col-span-1 md:col-span-2">
          <p className="text-xs text-muted-foreground">Latest scale</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold">
            {currentWeightKg != null
              ? formatWeight(currentWeightKg, state.profile.units)
              : "—"}
          </p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-white/70 p-4 backdrop-blur sm:col-span-1 md:col-span-2">
          <p className="text-xs text-muted-foreground">Trend</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold text-primary">
            {trendWeightKg != null
              ? formatWeight(trendWeightKg, state.profile.units)
              : "—"}
          </p>
        </div>
      </section>

      <div className="forge-panel-grid">
        <form
          onSubmit={submit}
          className="forge-rise forge-rise-delay-2 space-y-3 rounded-3xl border border-border/70 bg-white/75 p-4 shadow-sm backdrop-blur"
        >
          <h2 className="font-semibold">Log today</h2>
          <div className="grid gap-2">
            <Label>
              Weight ({state.profile.units === "metric" ? "kg" : "lb"})
            </Label>
            <Input
              type="number"
              inputMode="decimal"
              step="0.1"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={
                currentWeightKg != null
                  ? String(displayWeight(currentWeightKg, state.profile.units))
                  : "75.0"
              }
            />
          </div>
          <div className="grid gap-2">
            <Label>Note (optional)</Label>
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Morning, fasted"
            />
          </div>
          <Button type="submit" className="w-full">
            Save weigh-in
          </Button>
        </form>

        <section className="forge-rise forge-rise-delay-3 space-y-2">
          <h2 className="font-semibold">History</h2>
          {sorted.length === 0 ? (
            <p className="rounded-2xl bg-secondary/50 px-4 py-8 text-center text-sm text-muted-foreground">
              No weigh-ins yet. Consistency beats perfection — same time of day
              works best.
            </p>
          ) : (
            <div className="grid gap-2">
              {sorted.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 rounded-2xl border border-border/60 bg-white/65 px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      {formatWeight(entry.weightKg, state.profile.units)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {entry.date}
                      {entry.note ? ` · ${entry.note}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete weigh-in"
                    className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-destructive"
                    onClick={() => removeWeight(entry.id)}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
