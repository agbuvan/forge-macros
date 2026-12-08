"use client";

import { Minus, Plus } from "lucide-react";
import { useId, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const MIN_AGE = 13;
const MAX_AGE = 100;

type AgePickerProps = {
  value: number | null;
  onChange: (age: number) => void;
};

/**
 * Age entry that follows common mobile/web patterns:
 * - no assumed default
 * - large tap targets for +/-
 * - familiar select list for direct choice (keyboard / screen-reader friendly)
 * - decade shortcuts to jump without long scrolling
 */
export function AgePicker({ value, onChange }: AgePickerProps) {
  const labelId = useId();
  const listRef = useRef<HTMLDivElement>(null);

  const ages = useMemo(
    () =>
      Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => MIN_AGE + i),
    [],
  );

  const decades = useMemo(() => {
    const starts: number[] = [];
    for (let start = 10; start <= 90; start += 10) {
      const first = Math.max(MIN_AGE, start);
      const last = Math.min(MAX_AGE, start + 9);
      if (first <= last) starts.push(start === 10 ? MIN_AGE : start);
    }
    return starts;
  }, []);

  function setAge(next: number) {
    onChange(Math.min(MAX_AGE, Math.max(MIN_AGE, next)));
  }

  function jumpDecade(start: number) {
    const target =
      value != null && value >= start && value <= start + 9
        ? value
        : Math.min(MAX_AGE, Math.max(MIN_AGE, start === 10 ? 18 : start + 5));
    setAge(target);
    // Bring nearby ages into view in the chip rail
    requestAnimationFrame(() => {
      const el = listRef.current?.querySelector<HTMLButtonElement>(
        `[data-age="${target}"]`,
      );
      el?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    });
  }

  return (
    <div className="grid gap-3" role="group" aria-labelledby={labelId}>
      <Label id={labelId}>Age</Label>

      <div className="rounded-3xl border border-border/70 bg-white/75 p-4 shadow-sm backdrop-blur">
        <div className="flex items-center justify-center gap-4">
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            className="size-12 rounded-2xl"
            aria-label="Decrease age"
            disabled={value == null || value <= MIN_AGE}
            onClick={() => value != null && setAge(value - 1)}
          >
            <Minus className="size-5" />
          </Button>

          <div className="min-w-28 text-center" aria-live="polite">
            <p className="font-[family-name:var(--font-display)] text-5xl font-semibold tracking-tight text-primary">
              {value ?? "—"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {value == null ? "Not selected yet" : "years old"}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            className="size-12 rounded-2xl"
            aria-label="Increase age"
            disabled={value == null || value >= MAX_AGE}
            onClick={() => value != null && setAge(value + 1)}
          >
            <Plus className="size-5" />
          </Button>
        </div>

        <div className="mt-4 grid gap-2">
          <p className="text-xs font-medium text-muted-foreground">
            Jump by decade
          </p>
          <div className="flex flex-wrap gap-2">
            {decades.map((start) => {
              const label =
                start <= 19
                  ? "13–19"
                  : start === 100
                    ? "100"
                    : `${start}s`;
              const active =
                value != null &&
                value >= (start <= 19 ? MIN_AGE : start) &&
                value <= (start <= 19 ? 19 : Math.min(MAX_AGE, start + 9));
              return (
                <button
                  key={start}
                  type="button"
                  onClick={() => jumpDecade(start)}
                  className={`min-h-10 rounded-xl px-3 text-sm font-medium transition ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground hover:bg-muted"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          ref={listRef}
          className="mt-4 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="listbox"
          aria-label="Age choices"
        >
          {ages.map((age) => {
            const selected = value === age;
            return (
              <button
                key={age}
                type="button"
                role="option"
                data-age={age}
                aria-selected={selected}
                onClick={() => setAge(age)}
                className={`min-h-11 min-w-11 shrink-0 rounded-2xl text-sm font-semibold transition ${
                  selected
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-secondary/80 text-secondary-foreground hover:bg-muted"
                }`}
              >
                {age}
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <Select
            value={value != null ? String(value) : undefined}
            onValueChange={(v) => setAge(Number(v))}
          >
            <SelectTrigger className="w-full min-h-11" aria-label="Choose age from list">
              <SelectValue placeholder="Or choose from the full list" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {ages.map((age) => (
                <SelectItem key={age} value={String(age)}>
                  {age} years old
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
