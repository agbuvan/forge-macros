import type { Macros, Units } from "./types";

export function round(n: number, digits = 0): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function formatKcal(n: number): string {
  return `${Math.round(n).toLocaleString()} kcal`;
}

export function formatGrams(n: number): string {
  return `${Math.round(n)}g`;
}

export function formatWeight(kg: number, units: Units, digits = 1): string {
  if (units === "imperial") {
    return `${round(kg * 2.20462262, digits)} lb`;
  }
  return `${round(kg, digits)} kg`;
}

export function formatHeight(cm: number, units: Units): string {
  if (units === "imperial") {
    const totalIn = cm / 2.54;
    const ft = Math.floor(totalIn / 12);
    const inches = Math.round(totalIn % 12);
    return `${ft}'${inches}"`;
  }
  return `${Math.round(cm)} cm`;
}

export function kgFromInput(value: number, units: Units): number {
  return units === "imperial" ? value / 2.20462262 : value;
}

export function cmFromInput(value: number, units: Units): number {
  return units === "imperial" ? value * 2.54 : value;
}

export function displayWeight(kg: number, units: Units, digits = 1): number {
  return units === "imperial" ? round(kg * 2.20462262, digits) : round(kg, digits);
}

export function displayHeight(cm: number, units: Units): number {
  return units === "imperial" ? round(cm / 2.54, 0) : round(cm, 0);
}

export function macrosForGrams(per100g: Macros, grams: number): Macros {
  const m = grams / 100;
  return {
    calories: round(per100g.calories * m),
    protein: round(per100g.protein * m, 1),
    carbs: round(per100g.carbs * m, 1),
    fat: round(per100g.fat * m, 1),
  };
}

export function scaleMacros(macros: Macros, factor: number): Macros {
  return {
    calories: round(macros.calories * factor),
    protein: round(macros.protein * factor, 1),
    carbs: round(macros.carbs * factor, 1),
    fat: round(macros.fat * factor, 1),
  };
}

export function addMacros(a: Macros, b: Macros): Macros {
  return {
    calories: a.calories + b.calories,
    protein: a.protein + b.protein,
    carbs: a.carbs + b.carbs,
    fat: a.fat + b.fat,
  };
}

export function sumMacros(list: Macros[]): Macros {
  return list.reduce(addMacros, {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  });
}

export function pct(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.min(100, Math.round((part / whole) * 100));
}
