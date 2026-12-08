"use client";

import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import { AgePicker } from "@/components/age-picker";
import {
  ChoiceGroup,
  MeasurePicker,
} from "@/components/onboarding-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cmFromInput, kgFromInput } from "@/lib/format";
import { useForge } from "@/lib/store";
import type { ActivityLevel, GoalType, Profile, Sex, Units } from "@/lib/types";
import { DEFAULT_PROFILE } from "@/lib/types";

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
    description: "Pounds and inches",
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
    description: "Desk work, little formal exercise",
  },
  {
    value: "light" as const,
    label: "Lightly active",
    description: "Easy walks or training 1–3 days/week",
  },
  {
    value: "moderate" as const,
    label: "Moderately active",
    description: "Training about 3–5 days/week",
  },
  {
    value: "active" as const,
    label: "Active",
    description: "Hard training most days",
  },
  {
    value: "very_active" as const,
    label: "Very active",
    description: "Physical job or two-a-days",
  },
];

const GOAL_OPTIONS = [
  {
    value: "lose" as const,
    label: "Lose",
    description: "Reduce body fat",
  },
  {
    value: "maintain" as const,
    label: "Maintain",
    description: "Hold current weight",
  },
  {
    value: "gain" as const,
    label: "Gain",
    description: "Build weight intentionally",
  },
];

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
  const [age, setAge] = useState<number | null>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [weight, setWeight] = useState<number | null>(null);
  const [activity, setActivity] = useState<ActivityLevel | null>(null);
  const [goal, setGoal] = useState<GoalType | null>(null);
  const [weeklyChange, setWeeklyChange] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (signedInName) setName(signedInName);
  }, [signedInName]);

  const displayName = (hasAccountName ? signedInName : name).trim();

  function chooseUnits(next: Units) {
    if (units && next !== units) {
      setHeight(null);
      setWeight(null);
      setWeeklyChange(null);
    }
    setUnits(next);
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
      if (age == null) return "Select your age.";
      return null;
    }
    if (current === 1) {
      if (!units) return "Choose units first.";
      if (height == null) return "Select your height.";
      if (weight == null) return "Select your current weight.";
      if (!activity) return "Select your activity level.";
      return null;
    }
    if (current === 2) {
      if (!goal) return "Choose a primary goal.";
      if (goal !== "maintain" && weeklyChange == null) {
        return "Select a weekly rate for your goal.";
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

    if (
      !units ||
      !sex ||
      !activity ||
      !goal ||
      age == null ||
      height == null ||
      weight == null
    ) {
      setError("Finish every step before starting.");
      return;
    }

    const finalName = displayName;
    if (!finalName) {
      setError("Enter your name to continue.");
      setStep(0);
      return;
    }

    if (goal !== "maintain" && weeklyChange == null) {
      setError("Select a weekly rate for your goal.");
      setStep(2);
      return;
    }

    const heightCm = cmFromInput(height, units);
    const weightKg = kgFromInput(weight, units);
    const rate = weeklyChange == null ? 0 : Math.abs(weeklyChange);
    const rateKg =
      units === "imperial" ? rate / 2.20462262 : rate;
    const weeklyChangeKg =
      goal === "maintain" ? 0 : goal === "lose" ? -rateKg : rateKg;

    const profile: Profile = {
      ...DEFAULT_PROFILE,
      name: finalName,
      sex,
      age,
      heightCm,
      activity,
      goal,
      weeklyChangeKg,
      units,
      onboardingComplete: true,
    };
    completeOnboarding(profile, weightKg);
  }

  const heightConfig =
    units === "imperial"
      ? {
          label: "Height",
          unitLabel: "in",
          min: 55,
          max: 84,
          step: 1,
          presets: [62, 65, 68, 70, 72, 74],
        }
      : {
          label: "Height",
          unitLabel: "cm",
          min: 140,
          max: 210,
          step: 1,
          presets: [160, 165, 170, 175, 180, 185],
        };

  const weightConfig =
    units === "imperial"
      ? {
          label: "Current weight",
          unitLabel: "lb",
          min: 90,
          max: 400,
          step: 1,
          railStep: 2,
          presets: [120, 140, 160, 180, 200, 220],
        }
      : {
          label: "Current weight",
          unitLabel: "kg",
          min: 40,
          max: 180,
          step: 0.5,
          railStep: 1,
          presets: [55, 65, 75, 85, 95, 105],
        };

  const rateConfig =
    units === "imperial"
      ? {
          label: "Weekly rate",
          unitLabel: "lb / week",
          min: 0.5,
          max: 2,
          step: 0.25,
          presets: [0.5, 0.75, 1, 1.25, 1.5],
        }
      : {
          label: "Weekly rate",
          unitLabel: "kg / week",
          min: 0.2,
          max: 1,
          step: 0.05,
          railStep: 0.05,
          presets: [0.25, 0.4, 0.5, 0.6, 0.75],
        };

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
              <div className="grid gap-2">
                <Label htmlFor="onboarding-name">What should we call you?</Label>
                <Input
                  id="onboarding-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="First and last name"
                  autoFocus
                  required
                  className="min-h-12"
                />
              </div>
            )}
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
            <AgePicker value={age} onChange={setAge} />
          </>
        )}

        {step === 1 && units && (
          <>
            <MeasurePicker
              label={heightConfig.label}
              value={height}
              onChange={setHeight}
              unitLabel={heightConfig.unitLabel}
              min={heightConfig.min}
              max={heightConfig.max}
              step={heightConfig.step}
              presets={heightConfig.presets}
            />
            <MeasurePicker
              label={weightConfig.label}
              value={weight}
              onChange={setWeight}
              unitLabel={weightConfig.unitLabel}
              min={weightConfig.min}
              max={weightConfig.max}
              step={weightConfig.step}
              railStep={weightConfig.railStep}
              presets={weightConfig.presets}
            />
            <ChoiceGroup
              label="Activity level"
              value={activity}
              onChange={setActivity}
              options={ACTIVITY_OPTIONS}
              columns={2}
            />
          </>
        )}

        {step === 2 && (
          <>
            <ChoiceGroup
              label="Primary goal"
              value={goal}
              onChange={(nextGoal) => {
                setGoal(nextGoal);
                if (nextGoal === "maintain") setWeeklyChange(null);
              }}
              options={GOAL_OPTIONS}
              columns={3}
            />
            {goal && goal !== "maintain" && units ? (
              <MeasurePicker
                label={rateConfig.label}
                value={weeklyChange}
                onChange={setWeeklyChange}
                unitLabel={rateConfig.unitLabel}
                min={rateConfig.min}
                max={rateConfig.max}
                step={rateConfig.step}
                railStep={rateConfig.railStep}
                presets={rateConfig.presets}
                emptyHint="Choose how fast to change"
              />
            ) : null}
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
          <Button variant="outline" className="min-h-11 flex-1" onClick={back}>
            Back
          </Button>
        )}
        {step < STEPS.length - 1 ? (
          <Button className="min-h-11 flex-1" onClick={next}>
            Continue
          </Button>
        ) : (
          <Button className="min-h-11 flex-1" onClick={finish}>
            Start tracking
          </Button>
        )}
      </div>
    </div>
  );
}
