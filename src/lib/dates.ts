import {
  addDays,
  format,
  parseISO,
  startOfWeek,
  subDays,
  isToday as isTodayFn,
  isYesterday as isYesterdayFn,
} from "date-fns";

export function todayKey(date = new Date()): string {
  return format(date, "yyyy-MM-dd");
}

export function formatDayLabel(dateKey: string): string {
  const d = parseISO(dateKey);
  if (isTodayFn(d)) return "Today";
  if (isYesterdayFn(d)) return "Yesterday";
  return format(d, "EEE, MMM d");
}

export function shiftDate(dateKey: string, days: number): string {
  return format(addDays(parseISO(dateKey), days), "yyyy-MM-dd");
}

export function lastNDates(n: number, end = todayKey()): string[] {
  const dates: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    dates.push(shiftDate(end, -i));
  }
  return dates;
}

export function weekStart(dateKey: string): string {
  return format(startOfWeek(parseISO(dateKey), { weekStartsOn: 1 }), "yyyy-MM-dd");
}

export function daysBetween(a: string, b: string): number {
  const ms = parseISO(b).getTime() - parseISO(a).getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function previousDay(dateKey: string): string {
  return format(subDays(parseISO(dateKey), 1), "yyyy-MM-dd");
}
