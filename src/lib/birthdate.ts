import { differenceInYears, isValid, parseISO } from "date-fns";

export const MIN_PROFILE_AGE = 13;
export const MAX_PROFILE_AGE = 100;

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/** Build YYYY-MM-DD from parts. Returns null if incomplete/invalid. */
export function buildBirthdate(
  year: number | null,
  month: number | null,
  day: number | null,
): string | null {
  if (year == null || month == null || day == null) return null;
  if (month < 1 || month > 12 || day < 1) return null;
  if (day > daysInMonth(year, month)) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function ageFromBirthdate(
  birthdate: string,
  on?: Date,
): number | null {
  const parsed = parseISO(birthdate);
  if (!isValid(parsed)) return null;
  const age = differenceInYears(on ?? new Date(), parsed);
  if (!Number.isFinite(age) || age < 0) return null;
  return age;
}

export function isValidProfileBirthdate(
  birthdate: string,
  on?: Date,
): boolean {
  const age = ageFromBirthdate(birthdate, on);
  if (age == null) return false;
  return age >= MIN_PROFILE_AGE && age <= MAX_PROFILE_AGE;
}

/** Prefer live age from birthdate; fall back to stored age for older profiles. */
export function profileAge(
  profile: { birthdate?: string | null; age?: number },
  on?: Date,
): number {
  // Avoid touching `new Date()` when birthdate is unset so prerender stays pure.
  if (profile.birthdate) {
    const fromBirth = ageFromBirthdate(profile.birthdate, on);
    if (fromBirth != null) return fromBirth;
  }
  if (typeof profile.age === "number" && Number.isFinite(profile.age) && profile.age > 0) {
    return profile.age;
  }
  return MIN_PROFILE_AGE;
}

export function parseBirthdateParts(birthdate: string | null | undefined): {
  year: number | null;
  month: number | null;
  day: number | null;
} {
  if (!birthdate || !/^\d{4}-\d{2}-\d{2}$/.test(birthdate)) {
    return { year: null, month: null, day: null };
  }
  const [y, m, d] = birthdate.split("-").map(Number);
  if (!y || !m || !d) return { year: null, month: null, day: null };
  return { year: y, month: m, day: d };
}
