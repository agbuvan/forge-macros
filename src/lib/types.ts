export type Sex = "male" | "female";
export type GoalType = "lose" | "maintain" | "gain";
export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very_active";
export type MealType = "breakfast" | "lunch" | "dinner" | "snacks";
export type Units = "metric" | "imperial";

export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface FoodItem {
  id: string;
  name: string;
  brand?: string;
  servingLabel: string;
  servingGrams: number;
  per100g: Macros;
  favorite?: boolean;
  custom?: boolean;
  barcode?: string;
}

export interface DiaryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  meal: MealType;
  foodId: string;
  foodName: string;
  brand?: string;
  servings: number;
  servingLabel: string;
  macros: Macros;
  loggedAt: string;
}

export interface WeightEntry {
  id: string;
  date: string;
  weightKg: number;
  note?: string;
}

export interface CustomFood extends FoodItem {
  custom: true;
}

export interface RecipeIngredient {
  foodId: string;
  foodName: string;
  grams: number;
  macros: Macros;
}

export interface Recipe {
  id: string;
  name: string;
  servings: number;
  ingredients: RecipeIngredient[];
  totalMacros: Macros;
  createdAt: string;
}

export interface Profile {
  name: string;
  sex: Sex;
  /** YYYY-MM-DD — source of truth for age when set */
  birthdate: string | null;
  /** Cached/legacy age; prefer birthdate via profileAge() */
  age: number;
  heightCm: number;
  activity: ActivityLevel;
  goal: GoalType;
  /** Desired weekly weight change in kg (negative = loss) */
  weeklyChangeKg: number;
  proteinPerKg: number;
  fatPerKg: number;
  units: Units;
  /** Manual calorie override; null = adaptive */
  calorieOverride: number | null;
  onboardingComplete: boolean;
}

export interface DaySummary {
  date: string;
  intake: Macros;
  weightKg: number | null;
  trendWeightKg: number | null;
  expenditure: number | null;
  targetCalories: number;
}

export interface AppState {
  version: number;
  profile: Profile;
  diary: DiaryEntry[];
  weights: WeightEntry[];
  customFoods: CustomFood[];
  recipes: Recipe[];
  favorites: string[];
}

export const EMPTY_MACROS: Macros = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
};

export const DEFAULT_PROFILE: Profile = {
  name: "",
  sex: "male",
  birthdate: null,
  age: 0,
  heightCm: 175,
  activity: "moderate",
  goal: "lose",
  weeklyChangeKg: -0.45,
  proteinPerKg: 2.0,
  fatPerKg: 0.8,
  units: "metric",
  calorieOverride: null,
  onboardingComplete: false,
};
