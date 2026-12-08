"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ageFromBirthdate,
  buildBirthdate,
  daysInMonth,
  MAX_PROFILE_AGE,
  MIN_PROFILE_AGE,
} from "@/lib/birthdate";

const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
] as const;

type BirthdatePickerProps = {
  year: number | null;
  month: number | null;
  day: number | null;
  onChange: (next: {
    year: number | null;
    month: number | null;
    day: number | null;
  }) => void;
};

export function BirthdatePicker({
  year,
  month,
  day,
  onChange,
}: BirthdatePickerProps) {
  const labelId = useId();
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(new Date());
  }, []);

  const maxYear = (today ?? new Date(0)).getFullYear() - MIN_PROFILE_AGE;
  const minYear = (today ?? new Date(0)).getFullYear() - MAX_PROFILE_AGE;

  const years = useMemo(() => {
    if (!today) return [] as number[];
    const list: number[] = [];
    for (let y = maxYear; y >= minYear; y -= 1) list.push(y);
    return list;
  }, [today, maxYear, minYear]);

  const maxDay =
    year != null && month != null ? daysInMonth(year, month) : 31;

  const days = useMemo(
    () => Array.from({ length: maxDay }, (_, i) => i + 1),
    [maxDay],
  );

  const birthdate = buildBirthdate(year, month, day);
  const age =
    birthdate && today ? ageFromBirthdate(birthdate, today) : null;

  function setPart(part: "year" | "month" | "day", value: number) {
    const next = { year, month, day, [part]: value };
    if (
      next.year != null &&
      next.month != null &&
      next.day != null &&
      next.day > daysInMonth(next.year, next.month)
    ) {
      next.day = daysInMonth(next.year, next.month);
    }
    onChange(next);
  }

  return (
    <div className="grid gap-2" role="group" aria-labelledby={labelId}>
      <div className="flex items-end justify-between gap-3">
        <Label id={labelId}>Date of birth</Label>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {age == null ? "Used for BMR" : `${age} years old`}
        </p>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)_minmax(0,1fr)]">
        <Select
          value={month != null ? String(month) : undefined}
          onValueChange={(v) => setPart("month", Number(v))}
        >
          <SelectTrigger
            className="h-11 min-h-11 w-full min-w-0 rounded-xl text-sm sm:h-12 sm:min-h-12 sm:rounded-2xl lg:h-14 lg:min-h-14"
            aria-label="Birth month"
          >
            <SelectValue placeholder="Month" />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {MONTHS.map((m) => (
              <SelectItem key={m.value} value={String(m.value)}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={day != null ? String(day) : undefined}
          onValueChange={(v) => setPart("day", Number(v))}
        >
          <SelectTrigger
            className="h-11 min-h-11 w-full min-w-0 rounded-xl text-sm sm:h-12 sm:min-h-12 sm:rounded-2xl lg:h-14 lg:min-h-14"
            aria-label="Birth day"
          >
            <SelectValue placeholder="Day" />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {days.map((d) => (
              <SelectItem key={d} value={String(d)}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={year != null ? String(year) : undefined}
          onValueChange={(v) => setPart("year", Number(v))}
        >
          <SelectTrigger
            className="h-11 min-h-11 w-full min-w-0 rounded-xl text-sm sm:h-12 sm:min-h-12 sm:rounded-2xl lg:h-14 lg:min-h-14"
            aria-label="Birth year"
          >
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {years.map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
