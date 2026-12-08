import { round } from "@/lib/format";
import type { GoalType, Units } from "@/lib/types";

/**
 * Sustainable weekly weight change (kg) from guideline rates.
 *
 * Loss: CDC and ACSM recommend about 1–2 lb/week (≈0.45–0.9 kg) for
 * gradual loss that is more likely to stick. We target ~0.5% of body
 * weight per week and clamp into that band so lighter people stay near
 * ~1 lb/week and heavier people stay at or under ~2 lb/week.
 *
 * Gain: slower lean-gain pace (~0.25% body weight / week), clamped to
 * roughly 0.2–0.5 kg/week so surplus stays modest.
 *
 * Sources: CDC Healthy Weight (updated 2025); ACSM position stand on
 * weight loss / regain prevention; Academy of Nutrition and Dietetics /
 * NHLBI adult weight-management guidance (1–2 lb/week).
 */
export function recommendedWeeklyChangeKg(
  goal: GoalType,
  weightKg: number,
): number {
  const mass = Number.isFinite(weightKg) && weightKg > 0 ? weightKg : 75;

  if (goal === "maintain") return 0;

  if (goal === "lose") {
    const pct = mass * 0.005;
    return -round(Math.min(0.9, Math.max(0.35, pct)), 2);
  }

  const pct = mass * 0.0025;
  return round(Math.min(0.5, Math.max(0.2, pct)), 2);
}

export function formatWeeklyRate(kgPerWeek: number, units: Units): string {
  const abs = Math.abs(kgPerWeek);
  if (units === "imperial") {
    return `${round(abs * 2.20462262, 1)} lb / week`;
  }
  return `${round(abs, 2)} kg / week`;
}

export function weeklyRateExplanation(goal: GoalType): string {
  if (goal === "lose") {
    return "Forge sets a gradual ~1–2 lb/week pace (CDC / ACSM guidance) so the cut is sustainable long-term. Your calorie target adapts from your logged intake and weight trend.";
  }
  if (goal === "gain") {
    return "Forge sets a modest weekly gain so most of the surplus can support lean mass, not a rapid bulk.";
  }
  return "Calories stay aligned with estimated expenditure so weight holds steady.";
}
