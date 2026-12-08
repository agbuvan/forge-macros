"use client";

import { signOut, useSession } from "next-auth/react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BirthdatePicker } from "@/components/birthdate-picker";
import {
  ageFromBirthdate,
  buildBirthdate,
  isValidProfileBirthdate,
  parseBirthdateParts,
  profileAge,
} from "@/lib/birthdate";
import { displayWeight, formatHeight } from "@/lib/format";
import { clearOfflineMode } from "@/lib/offline-mode";
import { useForge } from "@/lib/store";
import type { ActivityLevel, GoalType, Units } from "@/lib/types";
import {
  formatWeeklyRate,
  recommendedWeeklyChangeKg,
  weeklyRateExplanation,
} from "@/lib/weekly-change";

export function SettingsView() {
  const { data: session } = useSession();
  const {
    state,
    cloudSync,
    updateProfile,
    expenditure,
    targets,
    currentWeightKg,
    exportBackup,
    importBackup,
    resetAll,
  } = useForge();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);

  function downloadBackup() {
    const blob = new Blob([exportBackup()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `forge-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Backup downloaded.");
  }

  async function onImportFile(file: File | null) {
    if (!file) return;
    try {
      const text = await file.text();
      importBackup(text);
      setMessage("Backup restored.");
    } catch {
      setMessage("Could not import that file.");
    }
  }

  function handleReset() {
    if (
      typeof window !== "undefined" &&
      window.confirm("Erase all Forge data on this device?")
    ) {
      resetAll();
    }
  }

  return (
    <div className="space-y-6 pb-4 md:pb-0">
      <header className="forge-rise pt-2">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
          More
        </h1>
        <p className="text-sm text-muted-foreground">
          Program, macros, and backups
        </p>
      </header>

      <section className="forge-rise forge-rise-delay-1 rounded-3xl border border-border/70 bg-white/75 p-4 shadow-sm backdrop-blur">
        <h2 className="mb-3 font-semibold">Live targets</h2>
        <div className="forge-stats-grid text-sm">
          <Target label="Expenditure" value={`${Math.round(expenditure)} kcal`} />
          <Target label="Calories" value={`${Math.round(targets.calories)} kcal`} />
          <Target label="Protein" value={`${Math.round(targets.protein)} g`} />
          <Target label="Carbs" value={`${Math.round(targets.carbs)} g`} />
          <Target label="Fat" value={`${Math.round(targets.fat)} g`} />
          <Target
            label="Age"
            value={`${profileAge(state.profile)} yrs`}
          />
          <Target
            label="Height"
            value={formatHeight(state.profile.heightCm, state.profile.units)}
          />
        </div>
      </section>

      <div className="forge-panel-grid">
      <section className="forge-rise forge-rise-delay-2 space-y-4 rounded-3xl border border-border/70 bg-white/75 p-4 shadow-sm backdrop-blur">
        <h2 className="font-semibold">Profile</h2>
        <Field label="Name">
          <Input
            value={state.profile.name}
            onChange={(e) => updateProfile({ name: e.target.value })}
          />
        </Field>
        <BirthdatePicker
          {...parseBirthdateParts(state.profile.birthdate)}
          onChange={({ year, month, day }) => {
            const next = buildBirthdate(year, month, day);
            if (!next || !isValidProfileBirthdate(next)) return;
            const nextAge = ageFromBirthdate(next);
            if (nextAge == null) return;
            updateProfile({ birthdate: next, age: nextAge });
          }}
        />
        <Field label="Units">
          <Select
            value={state.profile.units}
            onValueChange={(v) => updateProfile({ units: v as Units })}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="metric">Metric</SelectItem>
              <SelectItem value="imperial">Imperial</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Activity">
          <Select
            value={state.profile.activity}
            onValueChange={(v) =>
              updateProfile({ activity: v as ActivityLevel })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sedentary">Sedentary</SelectItem>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="moderate">Moderate</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="very_active">Very active</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Goal">
          <Select
            value={state.profile.goal}
            onValueChange={(v) => {
              const goal = v as GoalType;
              updateProfile({
                goal,
                weeklyChangeKg: recommendedWeeklyChangeKg(
                  goal,
                  currentWeightKg ?? 75,
                ),
              });
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="lose">Lose fat</SelectItem>
              <SelectItem value="maintain">Maintain</SelectItem>
              <SelectItem value="gain">Gain weight</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <p className="text-sm text-muted-foreground">
          Pace:{" "}
          <span className="font-medium text-foreground">
            {state.profile.goal === "maintain"
              ? "Hold steady"
              : formatWeeklyRate(
                  state.profile.weeklyChangeKg,
                  state.profile.units,
                )}
          </span>
          . {weeklyRateExplanation(state.profile.goal)}
        </p>
        <Field label="Protein per kg bodyweight">
          <Input
            type="number"
            step="0.1"
            value={state.profile.proteinPerKg}
            onChange={(e) =>
              updateProfile({ proteinPerKg: Number(e.target.value) || 2 })
            }
          />
        </Field>
        <Field label="Fat per kg bodyweight">
          <Input
            type="number"
            step="0.1"
            value={state.profile.fatPerKg}
            onChange={(e) =>
              updateProfile({ fatPerKg: Number(e.target.value) || 0.8 })
            }
          />
        </Field>
        <Field label="Manual calorie override (blank = adaptive)">
          <Input
            type="number"
            placeholder={`${Math.round(targets.calories)}`}
            value={state.profile.calorieOverride ?? ""}
            onChange={(e) => {
              const raw = e.target.value.trim();
              updateProfile({
                calorieOverride: raw === "" ? null : Number(raw) || null,
              });
            }}
          />
        </Field>
        <p className="text-xs text-muted-foreground">
          Current display units sample:{" "}
          {displayWeight(75, state.profile.units)}
          {state.profile.units === "imperial" ? " lb" : " kg"} /{" "}
          {formatHeight(175, state.profile.units)}
        </p>
      </section>

      <div className="space-y-6">
      <section className="forge-rise forge-rise-delay-3 space-y-3 rounded-3xl border border-border/70 bg-white/75 p-4 shadow-sm backdrop-blur">
        <h2 className="font-semibold">Account</h2>
        {session?.user ? (
          <>
            <p className="text-sm text-muted-foreground">
              Signed in as {session.user.email || session.user.name || "user"}
              {cloudSync ? " · cloud sync on" : " · local only"}
            </p>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              Sign out
            </Button>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Offline mode — data stays on this device until you create a Forge
              account or sign in.
            </p>
            <Button
              className="w-full"
              variant="outline"
              onClick={() => {
                clearOfflineMode();
                window.location.href = "/";
              }}
            >
              Sign in / create account
            </Button>
          </>
        )}
      </section>

      <section className="space-y-3 rounded-3xl border border-border/70 bg-white/75 p-4 shadow-sm backdrop-blur">
        <h2 className="font-semibold">Data</h2>
        <p className="text-sm text-muted-foreground">
          {cloudSync
            ? "Your diary and weigh-ins sync to your Forge account. Export is still available as a personal backup."
            : "Export regularly if you switch devices, or sign in to sync automatically."}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button className="flex-1" onClick={downloadBackup}>
            Export backup
          </Button>
          <Button
            className="flex-1"
            variant="outline"
            onClick={() => fileRef.current?.click()}
          >
            Import backup
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => onImportFile(e.target.files?.[0] ?? null)}
          />
        </div>
        <Button variant="destructive" className="w-full" onClick={handleReset}>
          Reset all data
        </Button>
        {message && (
          <p className="text-sm text-primary" role="status">
            {message}
          </p>
        )}
      </section>
      </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function Target({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-secondary/50 px-3 py-2">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
