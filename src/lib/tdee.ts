import { profileAge } from "./birthdate";
import { daysBetween, lastNDates, todayKey } from "./dates";
import { round } from "./format";
import type {
  ActivityLevel,
  DiaryEntry,
  Macros,
  Profile,
  Sex,
  WeightEntry,
} from "./types";
import { EMPTY_MACROS } from "./types";

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/** ~7700 kcal stored per kg of body tissue change (mixed lean/fat estimate) */
const KCAL_PER_KG = 7700;

export function mifflinStJeorBmr(
  sex: Sex,
  weightKg: number,
  heightCm: number,
  age: number,
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "male" ? base + 5 : base - 161;
}

export function staticTdee(
  profile: Profile,
  weightKg: number,
): number {
  const bmr = mifflinStJeorBmr(
    profile.sex,
    weightKg,
    profile.heightCm,
    profileAge(profile),
  );
  return round(bmr * ACTIVITY_MULTIPLIERS[profile.activity]);
}

export function intakeForDate(diary: DiaryEntry[], date: string): Macros {
  return diary
    .filter((e) => e.date === date)
    .reduce(
      (acc, e) => ({
        calories: acc.calories + e.macros.calories,
        protein: acc.protein + e.macros.protein,
        carbs: acc.carbs + e.macros.carbs,
        fat: acc.fat + e.macros.fat,
      }),
      { ...EMPTY_MACROS },
    );
}

/** Exponentially weighted moving average of scale weight */
export function trendWeights(
  weights: WeightEntry[],
  alpha = 0.1,
): Map<string, number> {
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const map = new Map<string, number>();
  if (sorted.length === 0) return map;

  let trend = sorted[0].weightKg;
  map.set(sorted[0].date, trend);
  for (let i = 1; i < sorted.length; i += 1) {
    const days = Math.max(1, daysBetween(sorted[i - 1].date, sorted[i].date));
    // Apply alpha per day elapsed so gaps don't under-smooth
    const a = 1 - (1 - alpha) ** days;
    trend = a * sorted[i].weightKg + (1 - a) * trend;
    map.set(sorted[i].date, trend);
  }
  return map;
}

export function latestWeightKg(weights: WeightEntry[]): number | null {
  if (weights.length === 0) return null;
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  return sorted[sorted.length - 1].weightKg;
}

export function latestTrendKg(weights: WeightEntry[]): number | null {
  const trends = trendWeights(weights);
  if (trends.size === 0) return null;
  const dates = [...trends.keys()].sort();
  return trends.get(dates[dates.length - 1]) ?? null;
}

/**
 * Adaptive expenditure estimate inspired by MacroFactor's algorithm:
 * average intake − energy balance inferred from trend-weight change.
 * Uses a rolling window and blends toward static TDEE early on.
 */
export function estimateExpenditure(
  profile: Profile,
  diary: DiaryEntry[],
  weights: WeightEntry[],
  asOf = todayKey(),
  windowDays = 21,
): number {
  const weight = latestTrendKg(weights) ?? latestWeightKg(weights);
  const baseline = weight
    ? staticTdee(profile, weight)
    : staticTdee(profile, 75);

  const trends = trendWeights(weights);
  const dates = lastNDates(windowDays, asOf);

  let intakeSum = 0;
  let intakeDays = 0;
  for (const date of dates) {
    const intake = intakeForDate(diary, date).calories;
    if (intake > 0) {
      intakeSum += intake;
      intakeDays += 1;
    }
  }

  if (intakeDays < 3 || trends.size < 2) {
    return baseline;
  }

  const avgIntake = intakeSum / intakeDays;

  // Trend change over the same window
  const trendDates = [...trends.keys()]
    .filter((d) => d <= asOf && d >= dates[0])
    .sort();
  if (trendDates.length < 2) return baseline;

  const first = trends.get(trendDates[0])!;
  const last = trends.get(trendDates[trendDates.length - 1])!;
  const spanDays = Math.max(
    1,
    daysBetween(trendDates[0], trendDates[trendDates.length - 1]),
  );
  const dailyKgChange = (last - first) / spanDays;
  const energyBalance = dailyKgChange * KCAL_PER_KG;
  const rawExpenditure = avgIntake - energyBalance;

  // Clamp extreme noise, then blend with baseline based on data confidence
  const clamped = Math.min(baseline * 1.45, Math.max(baseline * 0.55, rawExpenditure));
  const confidence = Math.min(1, intakeDays / 14);
  return round(confidence * clamped + (1 - confidence) * baseline);
}

export function calorieTarget(
  profile: Profile,
  expenditure: number,
): number {
  if (profile.calorieOverride != null) {
    return round(profile.calorieOverride);
  }
  const dailyDelta = (profile.weeklyChangeKg * KCAL_PER_KG) / 7;
  return Math.max(1200, round(expenditure + dailyDelta));
}

export function macroTargets(
  profile: Profile,
  weightKg: number,
  calories: number,
): Macros {
  const protein = round(Math.max(weightKg * profile.proteinPerKg, 80));
  const fat = round(Math.max(weightKg * profile.fatPerKg, 40));
  const proteinKcal = protein * 4;
  const fatKcal = fat * 9;
  const carbKcal = Math.max(0, calories - proteinKcal - fatKcal);
  const carbs = round(carbKcal / 4);
  return { calories, protein, carbs, fat };
}

export function goalLabel(profile: Profile): string {
  if (profile.goal === "maintain" || Math.abs(profile.weeklyChangeKg) < 0.05) {
    return "Maintain";
  }
  const abs = Math.abs(profile.weeklyChangeKg);
  const rate =
    profile.units === "imperial"
      ? `${(abs * 2.20462262).toFixed(1)} lb/wk`
      : `${abs.toFixed(2)} kg/wk`;
  return profile.weeklyChangeKg < 0 ? `Cut · ${rate}` : `Gain · ${rate}`;
}
