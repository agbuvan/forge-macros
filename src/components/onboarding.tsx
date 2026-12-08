"use client";

import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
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
  const { data: session } = useSession();
  const { completeOnboarding, state } = useForge();

  const signedInName = useMemo(() => {
    const fromSession = session?.user?.name?.trim() ?? "";
    const fromProfile = state.profile.name?.trim() ?? "";
    return fromSession || fromProfile;
  }, [session?.user?.name, state.profile.name]);

  const hasAccountName = signedInName.length > 0;

  const [step, setStep] = useState(0);
  const [units, setUnits] = useState<Units | "">("");
  const [name, setName] = useState(signedInName);
  const [sex, setSex] = useState<Sex | "">("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [activity, setActivity] = useState<ActivityLevel | "">("");
  const [goal, setGoal] = useState<GoalType | "">("");
  const [weeklyChange, setWeeklyChange] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (signedInName) setName(signedInName);
  }, [signedInName]);

  const displayName = (hasAccountName ? signedInName : name).trim();

  function next() {
    const message = validateStep(step);
    if (message) {
      setError(message);
      return;
    }
    setError(null);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    setError(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  function validateStep(current: number): string | null {
    if (current === 0) {
      if (!hasAccountName && !name.trim()) {
        return "Enter your name to continue.";
      }
      if (!units) return "Choose metric or imperial units.";
      if (!sex) return "Select sex for the BMR estimate.";
      if (!age.trim()) return "Enter your age.";
      const ageNum = Number(age);
      if (!Number.isFinite(ageNum) || ageNum < 13 || ageNum > 120) {
        return "Enter an age between 13 and 120.";
      }
      return null;
    }
    if (current === 1) {
      if (!height.trim()) return "Enter your height.";
      if (!weight.trim()) return "Enter your current weight.";
      if (!activity) return "Select your activity level.";
      const heightNum = Number(height);
      const weightNum = Number(weight);
      if (!Number.isFinite(heightNum) || heightNum <= 0) {
        return "Enter a valid height.";
      }
      if (!Number.isFinite(weightNum) || weightNum <= 0) {
        return "Enter a valid weight.";
      }
      return null;
    }
    if (current === 2) {
      if (!goal) return "Choose a primary goal.";
      if (goal !== "maintain") {
        if (!weeklyChange.trim()) {
          return "Enter a weekly rate for your goal.";
        }
        const rate = Number(weeklyChange);
        if (!Number.isFinite(rate) || rate <= 0) {
          return "Enter a positive weekly rate.";
        }
      }
      return null;
    }
    return null;
  }

  function finish() {
    for (let i = 0; i < STEPS.length - 1; i += 1) {
      const message = validateStep(i);
      if (message) {
        setError(message);
        setStep(i);
        return;
      }
    }

    if (!units || !sex || !activity || !goal) {
      setError("Finish every step before starting.");
      return;
    }

    const finalName = displayName;
    if (!finalName) {
      setError("Enter your name to continue.");
      setStep(0);
      return;
    }

    const heightCm = cmFromInput(Number(height), units);
    const weightKg = kgFromInput(Number(weight), units);
    const rate = Math.abs(Number(weeklyChange));
    const weeklyChangeKg =
      goal === "maintain" ? 0 : goal === "lose" ? -rate : rate;

    const profile: Profile = {
      ...DEFAULT_PROFILE,
      name: finalName,
      sex,
      age: Number(age),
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
          {displayName
            ? `Welcome, ${displayName}. Tell us about your body and goals so Forge can set targets from your data — not guesses.`
            : "Tell us about your body and goals so Forge can set targets from your data — not guesses."}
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
            {hasAccountName ? (
              <div className="rounded-2xl border border-border/70 bg-white/70 px-4 py-3 text-sm">
                <p className="text-xs text-muted-foreground">Signed in as</p>
                <p className="mt-0.5 font-semibold">{signedInName}</p>
              </div>
            ) : (
              <Field label="What should we call you?">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="First and last name"
                  autoFocus
                  required
                />
              </Field>
            )}
            <Field label="Units">
              <Select
                value={units || undefined}
                onValueChange={(v) => setUnits(v as Units)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select units" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="metric">Metric (kg, cm)</SelectItem>
                  <SelectItem value="imperial">Imperial (lb, in)</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Sex (for BMR estimate)">
              <Select
                value={sex || undefined}
                onValueChange={(v) => setSex(v as Sex)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select sex" />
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
                placeholder="Your age"
                required
              />
            </Field>
          </>
        )}

        {step === 1 && (
          <>
            <Field
              label={
                units === "imperial" ? "Height (in)" : "Height (cm)"
              }
            >
              <Input
                type="number"
                inputMode="decimal"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder={units === "imperial" ? "e.g. 70" : "e.g. 175"}
                required
              />
            </Field>
            <Field
              label={
                units === "imperial"
                  ? "Current weight (lb)"
                  : "Current weight (kg)"
              }
            >
              <Input
                type="number"
                inputMode="decimal"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder={units === "imperial" ? "e.g. 165" : "e.g. 75"}
                required
              />
            </Field>
            <Field label="Activity level">
              <Select
                value={activity || undefined}
                onValueChange={(v) => setActivity(v as ActivityLevel)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select activity level" />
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
            {goal && goal !== "maintain" && (
              <Field
                label={
                  units === "imperial" ? "Weekly rate (lb)" : "Weekly rate (kg)"
                }
              >
                <Input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={weeklyChange}
                  onChange={(e) => setWeeklyChange(e.target.value)}
                  placeholder={units === "imperial" ? "e.g. 1.0" : "e.g. 0.5"}
                  required
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Pick a rate that fits your plan. You can change this later in
                  More.
                </p>
              </Field>
            )}
          </>
        )}

        {step === 3 && (
          <div className="rounded-2xl border border-border/80 bg-white/70 p-5 shadow-sm backdrop-blur">
            <p className="font-[family-name:var(--font-display)] text-2xl font-semibold">
              You&apos;re set{displayName ? `, ${displayName}` : ""}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Log food and weigh-ins. Forge estimates your expenditure from how
              your trend weight responds to intake, then adapts your calorie
              target from that data.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-foreground/80">
              <li>• Food diary with common foods + custom entries</li>
              <li>• Adaptive TDEE from weight trend + intake</li>
              <li>• Protein / carb / fat targets that follow your goal</li>
              <li>• Export backups anytime</li>
            </ul>
          </div>
        )}

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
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
