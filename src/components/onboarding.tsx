"use client";

import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import { BirthdatePicker } from "@/components/birthdate-picker";
import {
  ChoiceGroup,
  HeightPicker,
} from "@/components/onboarding-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ageFromBirthdate,
  buildBirthdate,
  isValidProfileBirthdate,
} from "@/lib/birthdate";
import { cmFromInput, kgFromInput } from "@/lib/format";
import { useForge } from "@/lib/store";
import type { ActivityLevel, GoalType, Profile, Sex, Units } from "@/lib/types";
import { DEFAULT_PROFILE } from "@/lib/types";
import {
  formatWeeklyRate,
  recommendedWeeklyChangeKg,
  weeklyRateExplanation,
} from "@/lib/weekly-change";

const STEPS = ["You", "Body", "Goal", "Ready"] as const;

const UNIT_OPTIONS = [
  {
    value: "metric" as const,
    label: "Metric",
    description: "Kilograms and centimeters",
  },
  {
    value: "imperial" as const,
    label: "Imperial",
    description: "Pounds, feet and inches",
  },
];

const SEX_OPTIONS = [
  {
    value: "female" as const,
    label: "Female",
    description: "Used for BMR estimate",
  },
  {
    value: "male" as const,
    label: "Male",
    description: "Used for BMR estimate",
  },
];

const ACTIVITY_OPTIONS = [
  {
    value: "sedentary" as const,
    label: "Sedentary",
    description: "Mostly sitting",
  },
  {
    value: "light" as const,
    label: "Light",
    description: "1–3 easy days/week",
  },
  {
    value: "moderate" as const,
    label: "Moderate",
    description: "3–5 training days",
  },
  {
    value: "active" as const,
    label: "Active",
    description: "Hard most days",
  },
  {
    value: "very_active" as const,
    label: "Very active",
    description: "Physical job / 2-a-days",
  },
];

const GOAL_OPTIONS = [
  {
    value: "lose" as const,
    label: "Lose",
    description: "Gradual fat loss pace",
  },
  {
    value: "maintain" as const,
    label: "Maintain",
    description: "Hold current weight",
  },
  {
    value: "gain" as const,
    label: "Gain",
    description: "Modest lean bulk pace",
  },
];

const STEP_COPY = [
  "Units, sex, and date of birth",
  "Height, weight, and activity",
  "Goal — rate is set for you",
  "Review and start tracking",
] as const;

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
  const [units, setUnits] = useState<Units | null>(null);
  const [name, setName] = useState(signedInName);
  const [sex, setSex] = useState<Sex | null>(null);
  const [birthYear, setBirthYear] = useState<number | null>(null);
  const [birthMonth, setBirthMonth] = useState<number | null>(null);
  const [birthDay, setBirthDay] = useState<number | null>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [weightText, setWeightText] = useState("");
  const [activity, setActivity] = useState<ActivityLevel | null>(null);
  const [goal, setGoal] = useState<GoalType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (signedInName) setName(signedInName);
  }, [signedInName]);

  const displayName = (hasAccountName ? signedInName : name).trim();

  function chooseUnits(next: Units) {
    if (units && next !== units) {
      setHeight(null);
      setWeightText("");
    }
    setUnits(next);
  }

  function parseWeightInput(): number | null {
    const n = Number(weightText.trim());
    if (!Number.isFinite(n) || n <= 0) return null;
    return n;
  }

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
      const birthdate = buildBirthdate(birthYear, birthMonth, birthDay);
      if (!birthdate) return "Select your full date of birth.";
      if (!isValidProfileBirthdate(birthdate)) {
        return "Birthdate must put you between 13 and 100 years old.";
      }
      return null;
    }
    if (current === 1) {
      if (!units) return "Choose units first.";
      if (height == null) {
        return units === "imperial"
          ? "Select height in feet and inches."
          : "Select your height.";
      }
      const weight = parseWeightInput();
      if (weight == null) return "Enter your current weight.";
      const min = units === "imperial" ? 70 : 30;
      const max = units === "imperial" ? 450 : 250;
      if (weight < min || weight > max) {
        return units === "imperial"
          ? `Enter a weight between ${min} and ${max} lb.`
          : `Enter a weight between ${min} and ${max} kg.`;
      }
      if (!activity) return "Select your activity level.";
      return null;
    }
    if (current === 2) {
      if (!goal) return "Choose a primary goal.";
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

    const weight = parseWeightInput();
    if (
      !units ||
      !sex ||
      !activity ||
      !goal ||
      height == null ||
      weight == null
    ) {
      setError("Finish every step before starting.");
      return;
    }

    const birthdate = buildBirthdate(birthYear, birthMonth, birthDay);
    if (!birthdate || !isValidProfileBirthdate(birthdate)) {
      setError("Select a valid date of birth.");
      setStep(0);
      return;
    }

    const finalName = displayName;
    if (!finalName) {
      setError("Enter your name to continue.");
      setStep(0);
      return;
    }

    const derivedAge = ageFromBirthdate(birthdate);
    if (derivedAge == null) {
      setError("Select a valid date of birth.");
      setStep(0);
      return;
    }

    const heightCm = cmFromInput(height, units);
    const weightKg = kgFromInput(weight, units);
    const weeklyChangeKg = recommendedWeeklyChangeKg(goal, weightKg);

    const profile: Profile = {
      ...DEFAULT_PROFILE,
      name: finalName,
      sex,
      birthdate,
      age: derivedAge,
      heightCm,
      activity,
      goal,
      weeklyChangeKg,
      units,
      onboardingComplete: true,
    };
    completeOnboarding(profile, weightKg);
  }

  const weightUnit = units === "imperial" ? "lb" : "kg";
  const previewWeightKg =
    units && parseWeightInput() != null
      ? kgFromInput(parseWeightInput()!, units)
      : null;
  const previewRateKg =
    goal && previewWeightKg != null
      ? recommendedWeeklyChangeKg(goal, previewWeightKg)
      : null;

  return (
    <div className="min-h-dvh w-full px-4 py-5 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
      <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[minmax(17rem,22rem)_minmax(0,1fr)] lg:items-start lg:gap-10 xl:gap-14">
        <aside className="forge-rise lg:sticky lg:top-8">
          <p className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-primary lg:text-5xl">
            Forge
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground lg:text-base">
            {displayName
              ? `Welcome, ${displayName}. We’ll use your own measurements to set targets — nothing is guessed.`
              : "We’ll use your own measurements to set targets — nothing is guessed."}
          </p>

          {hasAccountName ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Account{" "}
              <span className="font-medium text-foreground">
                {signedInName}
              </span>
            </p>
          ) : null}

          {/* Mobile step rail */}
          <div className="mt-5 grid grid-cols-4 gap-2 lg:hidden">
            {STEPS.map((label, i) => (
              <div key={label}>
                <div
                  className={`h-1 rounded-full ${
                    i <= step ? "bg-primary" : "bg-border"
                  }`}
                />
                <p className="mt-1.5 text-[10px] font-medium text-muted-foreground">
                  {label}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop vertical steps */}
          <ol className="mt-8 hidden gap-3 lg:grid">
            {STEPS.map((label, i) => {
              const active = i === step;
              const done = i < step;
              return (
                <li
                  key={label}
                  className={`rounded-2xl border px-4 py-3 transition ${
                    active
                      ? "border-primary bg-accent/80"
                      : "border-border/70 bg-white/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex size-8 items-center justify-center rounded-full text-sm font-semibold ${
                        active || done
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{label}</p>
                      <p className="text-xs text-muted-foreground">
                        {STEP_COPY[i]}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </aside>

        <section className="forge-rise forge-rise-delay-1 rounded-3xl border border-border/80 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-6 lg:p-8">
          <div className="mb-5 flex items-end justify-between gap-3 border-b border-border/60 pb-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Step {step + 1} of {STEPS.length}
              </p>
              <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight sm:text-3xl">
                {STEPS[step]}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {STEP_COPY[step]}
              </p>
            </div>
          </div>

          <div className="grid gap-4 lg:gap-5">
            {step === 0 && (
              <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
                {!hasAccountName ? (
                  <div className="grid gap-2 lg:col-span-2">
                    <Label htmlFor="onboarding-name">
                      What should we call you?
                    </Label>
                    <Input
                      id="onboarding-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="First and last name"
                      autoFocus
                      required
                      className="min-h-11"
                    />
                  </div>
                ) : null}
                <ChoiceGroup
                  label="Units"
                  value={units}
                  onChange={chooseUnits}
                  options={UNIT_OPTIONS}
                />
                <ChoiceGroup
                  label="Sex"
                  value={sex}
                  onChange={setSex}
                  options={SEX_OPTIONS}
                />
                <div className="lg:col-span-2">
                  <BirthdatePicker
                    year={birthYear}
                    month={birthMonth}
                    day={birthDay}
                    onChange={({ year, month, day }) => {
                      setBirthYear(year);
                      setBirthMonth(month);
                      setBirthDay(day);
                    }}
                  />
                </div>
              </div>
            )}

            {step === 1 && units && (
              <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
                <HeightPicker
                  units={units}
                  value={height}
                  onChange={setHeight}
                />
                <div className="grid gap-2">
                  <Label htmlFor="onboarding-weight">
                    Current weight ({weightUnit})
                  </Label>
                  <Input
                    id="onboarding-weight"
                    type="number"
                    inputMode="decimal"
                    step={units === "imperial" ? "0.5" : "0.1"}
                    min={units === "imperial" ? 70 : 30}
                    max={units === "imperial" ? 450 : 250}
                    value={weightText}
                    onChange={(e) => setWeightText(e.target.value)}
                    placeholder={units === "imperial" ? "e.g. 185" : "e.g. 84"}
                    className="min-h-12 text-base"
                    autoComplete="off"
                  />
                </div>
                <div className="lg:col-span-2">
                  <ChoiceGroup
                    label="Activity level"
                    value={activity}
                    onChange={setActivity}
                    options={ACTIVITY_OPTIONS}
                    columns={5}
                  />
                </div>
              </div>
            )}

            {step === 2 && units && (
              <div className="grid gap-4 lg:gap-5">
                <ChoiceGroup
                  label="Primary goal"
                  value={goal}
                  onChange={setGoal}
                  options={GOAL_OPTIONS}
                  columns={3}
                />
                {goal ? (
                  <div className="rounded-2xl border border-border/70 bg-secondary/35 p-4 sm:p-5">
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                      Weekly pace
                    </p>
                    <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
                      {goal === "maintain"
                        ? "Hold steady"
                        : previewRateKg != null
                          ? `${goal === "lose" ? "Lose" : "Gain"} ${formatWeeklyRate(previewRateKg, units)}`
                          : "Enter weight on the Body step"}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {weeklyRateExplanation(goal)}
                    </p>
                  </div>
                ) : null}
              </div>
            )}

            {step === 3 && (
              <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
                <div className="rounded-2xl border border-border/70 bg-secondary/30 p-5">
                  <p className="font-[family-name:var(--font-display)] text-2xl font-semibold">
                    You&apos;re set{displayName ? `, ${displayName}` : ""}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Log food and weigh-ins. Forge estimates your expenditure
                    from how your trend weight responds to intake, then adapts
                    your calorie target from that data.
                  </p>
                </div>
                <ul className="space-y-2 rounded-2xl border border-border/70 bg-white/70 p-5 text-sm text-foreground/85">
                  <li>• Food diary with common foods + custom entries</li>
                  <li>• Adaptive TDEE from weight trend + intake</li>
                  <li>
                    • Sustainable weekly pace from CDC / ACSM guidance (no
                    aggressive crash cuts)
                  </li>
                  <li>• Protein / carb / fat targets that follow your goal</li>
                </ul>
              </div>
            )}

            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 border-t border-border/60 pt-5 sm:flex-row sm:justify-end sm:gap-3">
            {step > 0 && (
              <Button
                variant="outline"
                className="min-h-11 w-full sm:w-auto sm:min-w-28"
                onClick={back}
              >
                Back
              </Button>
            )}
            {step < STEPS.length - 1 ? (
              <Button
                className="min-h-11 w-full sm:w-auto sm:min-w-36"
                onClick={next}
              >
                Continue
              </Button>
            ) : (
              <Button
                className="min-h-11 w-full sm:w-auto sm:min-w-40"
                onClick={finish}
              >
                Start tracking
              </Button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
