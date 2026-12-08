import { DEFAULT_PROFILE, type AppState } from "./types";

export const STORAGE_KEY = "forge-nutrition-v1";
export const STATE_VERSION = 1;

export function createInitialState(): AppState {
  return {
    version: STATE_VERSION,
    profile: { ...DEFAULT_PROFILE },
    diary: [],
    weights: [],
    customFoods: [],
    recipes: [],
    favorites: [],
  };
}

export function loadState(): AppState {
  if (typeof window === "undefined") return createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    return {
      ...createInitialState(),
      ...parsed,
      profile: { ...DEFAULT_PROFILE, ...parsed.profile },
      diary: parsed.diary ?? [],
      weights: parsed.weights ?? [],
      customFoods: parsed.customFoods ?? [],
      recipes: parsed.recipes ?? [],
      favorites: parsed.favorites ?? [],
      version: STATE_VERSION,
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function exportStateJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function importStateJson(json: string): AppState {
  const parsed = JSON.parse(json) as AppState;
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Invalid backup file");
  }
  return {
    ...createInitialState(),
    ...parsed,
    profile: { ...DEFAULT_PROFILE, ...parsed.profile },
    diary: Array.isArray(parsed.diary) ? parsed.diary : [],
    weights: Array.isArray(parsed.weights) ? parsed.weights : [],
    customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
    recipes: Array.isArray(parsed.recipes) ? parsed.recipes : [],
    favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
    version: STATE_VERSION,
  };
}
