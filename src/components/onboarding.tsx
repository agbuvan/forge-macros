"use client";

import { useState } from "react";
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
import { cmFromInput, kgFromInput } from "@/lib/format";
import { useForge } from "@/lib/store";
import type { ActivityLevel, GoalType, Profile, Sex, Units } from "@/lib/types";
import { DEFAULT_PROFILE } from "@/lib/types";

const STEPS = ["You", "Body", "Goal", "Ready"] as const;

export function Onboarding() {
  const { completeOnboarding } = useForge();
  const [step, setStep] = useState(0);
  const [units, setUnits] = useState<Units>("metric");
  const [name, setName] = useState("");
  const [sex, setSex] = useState<Sex>("male");
  const [age, setAge] = useState("30");
  const [height, setHeight] = useState("175");
  const [weight, setWeight] = useState("75");
  const [activity, setActivity] = useState<ActivityLevel>("moderate");
  const [goal, setGoal] = useState<GoalType>("lose");
  const [weeklyChange, setWeeklyChange] = useState("0.5");

  function next() {
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0));
  }

  function finish() {
    const heightCm = cmFromInput(Number(height) || 175, units);
    const weightKg = kgFromInput(Number(weight) || 75, units);
    const rate = Math.abs(Number(weeklyChange) || 0.5);
    const weeklyChangeKg =
      goal === "maintain" ? 0 : goal === "lose" ? -rate : rate;

    const profile: Profile = {
      ...DEFAULT_PROFILE,
      name: name.trim() || "Athlete",
      sex,
      age: Number(age) || 30,
      heightCm,
      activity,
      goal,
      weeklyChangeKg,
      units,
      onboardingComplete: true,
    };
    completeOnboarding(profile, weightKg);
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-1 py-4 md:px-2 md:py-8">
      <div className="forge-rise mb-8">
        <p className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-primary">
          Forge
        </p>
        <p className="mt-2 max-w-sm text-muted-foreground">
          Adaptive macro tracking that learns your true expenditure from your
          weight trend — then sets targets that actually move the needle.
        </p>
      </div>

      <div className="mb-6 flex gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex-1">
            <div
              className={`h-1.5 rounded-full transition-colors ${
                i <= step ? "bg-primary" : "bg-border"
              }`}
            />
            <p className="mt-2 text-[11px] font-medium text-muted-foreground">
              {label}
            </p>
          </div>
        ))}
      </div>

      <div className="forge-rise flex flex-1 flex-col gap-5">
        {step === 0 && (
          <>
            <Field label="What should we call you?">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                autoFocus
              />
            </Field>
            <Field label="Units">
              <Select
                value={units}
                onValueChange={(v) => setUnits(v as Units)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="metric">Metric (kg, cm)</SelectItem>
                  <SelectItem value="imperial">Imperial (lb, in)</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Sex (for BMR estimate)">
              <Select value={sex} onValueChange={(v) => setSex(v as Sex)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Age">
              <Input
                type="number"
                inputMode="numeric"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </Field>
          </>
        )}

        {step === 1 && (
          <>
            <Field label={units === "metric" ? "Height (cm)" : "Height (in)"}>
              <Input
                type="number"
                inputMode="decimal"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
              />
            </Field>
            <Field label={units === "metric" ? "Current weight (kg)" : "Current weight (lb)"}>
              <Input
                type="number"
                inputMode="decimal"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </Field>
            <Field label="Activity level">
              <Select
                value={activity}
                onValueChange={(v) => setActivity(v as ActivityLevel)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sedentary">Sedentary</SelectItem>
                  <SelectItem value="light">Lightly active</SelectItem>
                  <SelectItem value="moderate">Moderately active</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="very_active">Very active</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <Field label="Primary goal">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["lose", "Lose"],
                    ["maintain", "Maintain"],
                    ["gain", "Gain"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setGoal(value)}
                    className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${
                      goal === value
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border bg-white/60 hover:bg-muted"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Field>
            {goal !== "maintain" && (
              <Field
                label={
                  units === "metric"
                    ? "Weekly rate (kg)"
                    : "Weekly rate (lb)"
                }
              >
                <Input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={weeklyChange}
                  onChange={(e) => setWeeklyChange(e.target.value)}
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  0.25–0.75 kg/week (0.5–1.5 lb) is usually sustainable.
                </p>
              </Field>
            )}
          </>
        )}

        {step === 3 && (
          <div className="rounded-2xl border border-border/80 bg-white/70 p-5 shadow-sm backdrop-blur">
            <p className="font-[family-name:var(--font-display)] text-2xl font-semibold">
              You&apos;re set, {name.trim() || "athlete"}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Log food and weigh-ins. Forge estimates your expenditure from how
              your trend weight responds to intake, then adapts your calorie
              target automatically. No static calculators locked in forever.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-foreground/80">
              <li>• Food diary with 70+ common foods + custom entries</li>
              <li>• Adaptive TDEE from weight trend + intake</li>
              <li>• Protein / carb / fat targets that follow your goal</li>
              <li>• Export backups anytime — data stays on your device</li>
            </ul>
          </div>
        )}
      </div>

      <div className="mt-8 flex gap-3">
        {step > 0 && (
          <Button variant="outline" className="flex-1" onClick={back}>
            Back
          </Button>
        )}
        {step < STEPS.length - 1 ? (
          <Button className="flex-1" onClick={next}>
            Continue
          </Button>
        ) : (
          <Button className="flex-1" onClick={finish}>
            Start tracking
          </Button>
        )}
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
