import {
  ageFromBirthdate,
  isValidProfileBirthdate,
} from "@/lib/birthdate";
import { createInitialState } from "@/lib/storage";
import { DEFAULT_PROFILE, type AppState, type Macros } from "@/lib/types";

const MAX_STATE_BYTES = 750_000;
const MAX_DIARY = 5_000;
const MAX_WEIGHTS = 2_000;
const MAX_FOODS = 1_000;
const MAX_RECIPES = 500;
const MAX_FAVORITES = 500;
const MAX_STR = 200;

function clipStr(value: unknown, max = MAX_STR): string {
  if (typeof value !== "string") return "";
  return value.slice(0, max);
}

function num(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return n;
}

function macros(value: unknown): Macros {
  const m = (value ?? {}) as Partial<Macros>;
  return {
    calories: Math.max(0, Math.min(50_000, num(m.calories))),
    protein: Math.max(0, Math.min(5_000, num(m.protein))),
    carbs: Math.max(0, Math.min(5_000, num(m.carbs))),
    fat: Math.max(0, Math.min(5_000, num(m.fat))),
  };
}

/** Sanitize client-uploaded state; reject oversized payloads. */
export function sanitizeAppState(raw: unknown): AppState | { error: string } {
  const encoded = JSON.stringify(raw ?? {});
  if (encoded.length > MAX_STATE_BYTES) {
    return { error: "payload_too_large" };
  }

  const parsed = (raw ?? {}) as Partial<AppState>;
  const base = createInitialState();
  const profileIn = (parsed.profile ?? {}) as Partial<AppState["profile"]>;

  const diary = Array.isArray(parsed.diary) ? parsed.diary.slice(0, MAX_DIARY) : [];
  const weights = Array.isArray(parsed.weights)
    ? parsed.weights.slice(0, MAX_WEIGHTS)
    : [];
  const customFoods = Array.isArray(parsed.customFoods)
    ? parsed.customFoods.slice(0, MAX_FOODS)
    : [];
  const recipes = Array.isArray(parsed.recipes)
    ? parsed.recipes.slice(0, MAX_RECIPES)
    : [];
  const favorites = Array.isArray(parsed.favorites)
    ? parsed.favorites
        .filter((f): f is string => typeof f === "string")
        .slice(0, MAX_FAVORITES)
        .map((f) => f.slice(0, 80))
    : [];

  return {
    ...base,
    version: 1,
    profile: {
      ...DEFAULT_PROFILE,
      name: clipStr(profileIn.name, 80),
      sex: profileIn.sex === "female" ? "female" : "male",
      birthdate: (() => {
        const raw = clipStr(profileIn.birthdate, 10);
        if (raw && isValidProfileBirthdate(raw)) return raw;
        return null;
      })(),
      age: (() => {
        const raw = clipStr(profileIn.birthdate, 10);
        if (raw && isValidProfileBirthdate(raw)) {
          return ageFromBirthdate(raw) ?? Math.max(13, Math.min(100, Math.round(num(profileIn.age, 0))));
        }
        return Math.max(13, Math.min(100, Math.round(num(profileIn.age, 0))));
      })(),
      heightCm: Math.max(100, Math.min(250, num(profileIn.heightCm, 175))),
      activity: (["sedentary", "light", "moderate", "active", "very_active"] as const).includes(
        profileIn.activity as never,
      )
        ? (profileIn.activity as AppState["profile"]["activity"])
        : "moderate",
      goal: (["lose", "maintain", "gain"] as const).includes(profileIn.goal as never)
        ? (profileIn.goal as AppState["profile"]["goal"])
        : "lose",
      weeklyChangeKg: Math.max(-2, Math.min(2, num(profileIn.weeklyChangeKg, -0.5))),
      proteinPerKg: Math.max(0.5, Math.min(4, num(profileIn.proteinPerKg, 2))),
      fatPerKg: Math.max(0.3, Math.min(2, num(profileIn.fatPerKg, 0.8))),
      units: profileIn.units === "imperial" ? "imperial" : "metric",
      calorieOverride:
        profileIn.calorieOverride == null
          ? null
          : Math.max(800, Math.min(10_000, num(profileIn.calorieOverride))),
      onboardingComplete: Boolean(profileIn.onboardingComplete),
    },
    diary: diary.map((entry) => ({
      id: clipStr((entry as { id?: string }).id, 40) || `log_${crypto.randomUUID().slice(0, 8)}`,
      date: clipStr((entry as { date?: string }).date, 16),
      meal: (["breakfast", "lunch", "dinner", "snacks"] as const).includes(
        (entry as { meal?: string }).meal as never,
      )
        ? ((entry as { meal: AppState["diary"][0]["meal"] }).meal)
        : "snacks",
      foodId: clipStr((entry as { foodId?: string }).foodId, 80),
      foodName: clipStr((entry as { foodName?: string }).foodName, 120),
      brand: clipStr((entry as { brand?: string }).brand, 80) || undefined,
      servings: Math.max(0, Math.min(100, num((entry as { servings?: number }).servings, 1))),
      servingLabel: clipStr((entry as { servingLabel?: string }).servingLabel, 80),
      macros: macros((entry as { macros?: Macros }).macros),
      loggedAt: clipStr((entry as { loggedAt?: string }).loggedAt, 40),
    })),
    weights: weights.map((entry) => ({
      id: clipStr((entry as { id?: string }).id, 40) || `wt_${crypto.randomUUID().slice(0, 8)}`,
      date: clipStr((entry as { date?: string }).date, 16),
      weightKg: Math.max(20, Math.min(400, num((entry as { weightKg?: number }).weightKg, 70))),
      note: clipStr((entry as { note?: string }).note, 200) || undefined,
    })),
    customFoods: customFoods.map((food) => ({
      id: clipStr((food as { id?: string }).id, 40) || `food_${crypto.randomUUID().slice(0, 8)}`,
      name: clipStr((food as { name?: string }).name, 120) || "Custom food",
      brand: clipStr((food as { brand?: string }).brand, 80) || undefined,
      servingLabel: clipStr((food as { servingLabel?: string }).servingLabel, 80) || "100g",
      servingGrams: Math.max(1, Math.min(5000, num((food as { servingGrams?: number }).servingGrams, 100))),
      per100g: macros((food as { per100g?: Macros }).per100g),
      custom: true as const,
      favorite: Boolean((food as { favorite?: boolean }).favorite),
      barcode:
        clipStr((food as { barcode?: string }).barcode, 32) || undefined,
    })),
    recipes: recipes.map((recipe) => ({
      id: clipStr((recipe as { id?: string }).id, 40) || `rcp_${crypto.randomUUID().slice(0, 8)}`,
      name: clipStr((recipe as { name?: string }).name, 120) || "Recipe",
      servings: Math.max(1, Math.min(50, num((recipe as { servings?: number }).servings, 1))),
      ingredients: Array.isArray((recipe as { ingredients?: unknown[] }).ingredients)
        ? (recipe as { ingredients: unknown[] }).ingredients.slice(0, 50).map((ing) => ({
            foodId: clipStr((ing as { foodId?: string }).foodId, 80),
            foodName: clipStr((ing as { foodName?: string }).foodName, 120),
            grams: Math.max(0, Math.min(5000, num((ing as { grams?: number }).grams))),
            macros: macros((ing as { macros?: Macros }).macros),
          }))
        : [],
      totalMacros: macros((recipe as { totalMacros?: Macros }).totalMacros),
      createdAt: clipStr((recipe as { createdAt?: string }).createdAt, 40),
    })),
    favorites,
  };
}
