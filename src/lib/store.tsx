"use client";

import { useSession } from "next-auth/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { todayKey } from "./dates";
import { macrosForGrams, scaleMacros, sumMacros } from "./format";
import { getFoodById } from "./foods";
import {
  createInitialState,
  exportStateJson,
  importStateJson,
  loadState,
  saveState,
} from "./storage";
import {
  calorieTarget,
  estimateExpenditure,
  intakeForDate,
  latestTrendKg,
  latestWeightKg,
  macroTargets,
  trendWeights,
} from "./tdee";
import type {
  AppState,
  CustomFood,
  DiaryEntry,
  FoodItem,
  Macros,
  MealType,
  Profile,
  Recipe,
  WeightEntry,
} from "./types";

type TabId = "today" | "progress" | "weight" | "more";

interface ForgeStore {
  ready: boolean;
  cloudSync: boolean;
  state: AppState;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  completeOnboarding: (profile: Profile, startWeightKg: number) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  logFood: (input: {
    food: FoodItem;
    meal: MealType;
    servings: number;
    date?: string;
  }) => void;
  removeDiaryEntry: (id: string) => void;
  updateDiaryEntry: (id: string, servings: number) => void;
  logWeight: (weightKg: number, date?: string, note?: string) => void;
  removeWeight: (id: string) => void;
  addCustomFood: (food: Omit<CustomFood, "id" | "custom">) => CustomFood;
  toggleFavorite: (foodId: string) => void;
  saveRecipe: (recipe: Omit<Recipe, "id" | "createdAt">) => void;
  removeRecipe: (id: string) => void;
  dayIntake: (date?: string) => Macros;
  targets: Macros;
  expenditure: number;
  currentWeightKg: number | null;
  trendWeightKg: number | null;
  weightTrendSeries: { date: string; weight: number; trend: number }[];
  exportBackup: () => string;
  importBackup: (json: string) => void;
  resetAll: () => void;
}

const ForgeContext = createContext<ForgeStore | null>(null);

function uid(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}

export function ForgeProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const [state, setState] = useState<AppState>(createInitialState);
  const [ready, setReady] = useState(false);
  const [cloudSync, setCloudSync] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [activeTab, setActiveTab] = useState<TabId>("today");
  const skipNextSave = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (status === "loading") return;
    let cancelled = false;

    async function boot() {
      setSelectedDate(todayKey());
      if (session?.user?.id) {
        try {
          const res = await fetch("/api/state", { cache: "no-store" });
          if (res.ok) {
            const data = (await res.json()) as { state: AppState };
            if (!cancelled) {
              skipNextSave.current = true;
              setState(data.state);
              setCloudSync(true);
              setReady(true);
              return;
            }
          }
        } catch {
          // fall through to local
        }
      }
      if (!cancelled) {
        setState(loadState());
        setCloudSync(false);
        setReady(true);
      }
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, status]);

  useEffect(() => {
    if (!ready) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }

    // Always keep a local cache for offline resilience
    saveState(state);

    if (!cloudSync) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void fetch("/api/state", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ state }),
      });
    }, 400);

    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [state, ready, cloudSync]);

  const persist = useCallback((updater: (prev: AppState) => AppState) => {
    setState(updater);
  }, []);

  const completeOnboarding = useCallback(
    (profile: Profile, startWeightKg: number) => {
      persist((prev) => ({
        ...prev,
        profile: { ...profile, onboardingComplete: true },
        weights: [
          {
            id: uid("wt"),
            date: todayKey(),
            weightKg: startWeightKg,
          },
        ],
      }));
    },
    [persist],
  );

  const updateProfile = useCallback(
    (patch: Partial<Profile>) => {
      persist((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
    },
    [persist],
  );

  const logFood = useCallback(
    (input: {
      food: FoodItem;
      meal: MealType;
      servings: number;
      date?: string;
    }) => {
      const grams = input.food.servingGrams * input.servings;
      const macros = macrosForGrams(input.food.per100g, grams);
      const entry: DiaryEntry = {
        id: uid("log"),
        date: input.date ?? selectedDate,
        meal: input.meal,
        foodId: input.food.id,
        foodName: input.food.name,
        brand: input.food.brand,
        servings: input.servings,
        servingLabel: input.food.servingLabel,
        macros,
        loggedAt: new Date().toISOString(),
      };
      persist((prev) => ({ ...prev, diary: [...prev.diary, entry] }));
    },
    [persist, selectedDate],
  );

  const removeDiaryEntry = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        diary: prev.diary.filter((e) => e.id !== id),
      }));
    },
    [persist],
  );

  const updateDiaryEntry = useCallback(
    (id: string, servings: number) => {
      persist((prev) => ({
        ...prev,
        diary: prev.diary.map((e) => {
          if (e.id !== id) return e;
          const food = getFoodById(e.foodId, prev.customFoods);
          if (!food) {
            const factor = servings / e.servings;
            return {
              ...e,
              servings,
              macros: scaleMacros(e.macros, factor),
            };
          }
          return {
            ...e,
            servings,
            macros: macrosForGrams(food.per100g, food.servingGrams * servings),
          };
        }),
      }));
    },
    [persist],
  );

  const logWeight = useCallback(
    (weightKg: number, date = todayKey(), note?: string) => {
      persist((prev) => {
        const existing = prev.weights.find((w) => w.date === date);
        if (existing) {
          return {
            ...prev,
            weights: prev.weights.map((w) =>
              w.date === date ? { ...w, weightKg, note } : w,
            ),
          };
        }
        const entry: WeightEntry = {
          id: uid("wt"),
          date,
          weightKg,
          note,
        };
        return { ...prev, weights: [...prev.weights, entry] };
      });
    },
    [persist],
  );

  const removeWeight = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        weights: prev.weights.filter((w) => w.id !== id),
      }));
    },
    [persist],
  );

  const addCustomFood = useCallback(
    (food: Omit<CustomFood, "id" | "custom">) => {
      const created: CustomFood = {
        ...food,
        id: uid("food"),
        custom: true,
      };
      persist((prev) => ({
        ...prev,
        customFoods: [created, ...prev.customFoods],
      }));
      return created;
    },
    [persist],
  );

  const toggleFavorite = useCallback(
    (foodId: string) => {
      persist((prev) => {
        const has = prev.favorites.includes(foodId);
        return {
          ...prev,
          favorites: has
            ? prev.favorites.filter((id) => id !== foodId)
            : [...prev.favorites, foodId],
        };
      });
    },
    [persist],
  );

  const saveRecipe = useCallback(
    (recipe: Omit<Recipe, "id" | "createdAt">) => {
      persist((prev) => ({
        ...prev,
        recipes: [
          {
            ...recipe,
            id: uid("rcp"),
            createdAt: new Date().toISOString(),
          },
          ...prev.recipes,
        ],
      }));
    },
    [persist],
  );

  const removeRecipe = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        recipes: prev.recipes.filter((r) => r.id !== id),
      }));
    },
    [persist],
  );

  const dayIntake = useCallback(
    (date = selectedDate) => intakeForDate(state.diary, date),
    [selectedDate, state.diary],
  );

  const currentWeightKg = latestWeightKg(state.weights);
  const trendWeightKg = latestTrendKg(state.weights);
  const asOf = selectedDate || "2000-01-01";
  const expenditure = estimateExpenditure(
    state.profile,
    state.diary,
    state.weights,
    asOf,
  );
  const calories = calorieTarget(state.profile, expenditure);
  const weightForMacros = trendWeightKg ?? currentWeightKg ?? 75;
  const targets = macroTargets(state.profile, weightForMacros, calories);

  const weightTrendSeries = useMemo(() => {
    const trends = trendWeights(state.weights);
    return [...state.weights]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((w) => ({
        date: w.date,
        weight: w.weightKg,
        trend: trends.get(w.date) ?? w.weightKg,
      }));
  }, [state.weights]);

  const exportBackup = useCallback(() => exportStateJson(state), [state]);

  const importBackup = useCallback((json: string) => {
    setState(importStateJson(json));
  }, []);

  const resetAll = useCallback(() => {
    setState(createInitialState());
  }, []);

  const value: ForgeStore = {
    ready,
    cloudSync,
    state,
    selectedDate,
    setSelectedDate,
    activeTab,
    setActiveTab,
    completeOnboarding,
    updateProfile,
    logFood,
    removeDiaryEntry,
    updateDiaryEntry,
    logWeight,
    removeWeight,
    addCustomFood,
    toggleFavorite,
    saveRecipe,
    removeRecipe,
    dayIntake,
    targets,
    expenditure,
    currentWeightKg,
    trendWeightKg,
    weightTrendSeries,
    exportBackup,
    importBackup,
    resetAll,
  };

  return (
    <ForgeContext.Provider value={value}>{children}</ForgeContext.Provider>
  );
}

export function useForge(): ForgeStore {
  const ctx = useContext(ForgeContext);
  if (!ctx) throw new Error("useForge must be used within ForgeProvider");
  return ctx;
}

export function mealEntries(
  diary: DiaryEntry[],
  date: string,
  meal: MealType,
): DiaryEntry[] {
  return diary.filter((e) => e.date === date && e.meal === meal);
}

export function mealTotals(entries: DiaryEntry[]): Macros {
  return sumMacros(entries.map((e) => e.macros));
}
