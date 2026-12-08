"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Units } from "@/lib/types";

export type ChoiceOption<T extends string> = {
  value: T;
  label: string;
  description?: string;
};

export function ChoiceGroup<T extends string>({
  label,
  value,
  onChange,
  options,
  columns = 2,
}: {
  label: string;
  value: T | null;
  onChange: (value: T) => void;
  options: ChoiceOption<T>[];
  columns?: 2 | 3 | 5;
}) {
  const labelId = useId();
  const gridClass =
    columns === 5
      ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
      : columns === 3
        ? "grid-cols-3"
        : "grid-cols-2";
  return (
    <div className="grid gap-2" role="group" aria-labelledby={labelId}>
      <Label id={labelId}>{label}</Label>
      <div className={`grid gap-2 sm:gap-2.5 ${gridClass}`}>
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.value)}
              className={`min-h-11 rounded-xl border px-2.5 py-2.5 text-left transition sm:min-h-12 sm:rounded-2xl sm:px-3 sm:py-3 lg:min-h-14 ${
                selected
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border/80 bg-white/70 hover:bg-muted/70"
              }`}
            >
              <span className="block text-sm font-semibold leading-tight">
                {option.label}
              </span>
              {option.description ? (
                <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground sm:text-xs">
                  {option.description}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function roundToStep(value: number, step: number): number {
  const decimals = String(step).includes(".")
    ? (String(step).split(".")[1]?.length ?? 0)
    : 0;
  const rounded = Math.round(value / step) * step;
  return Number(rounded.toFixed(decimals));
}

function formatMeasure(value: number, step: number): string {
  const decimals = String(step).includes(".")
    ? (String(step).split(".")[1]?.length ?? 0)
    : 0;
  return decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
}

/** Compact measure control: select + optional +/- fine-tune. */
export function MeasurePicker({
  label,
  value,
  onChange,
  unitLabel,
  min,
  max,
  step,
}: {
  label: string;
  value: number | null;
  onChange: (value: number) => void;
  unitLabel: string;
  min: number;
  max: number;
  step: number;
  railStep?: number;
  presets?: number[];
  emptyHint?: string;
}) {
  const labelId = useId();

  const values = useMemo(() => {
    const list: number[] = [];
    for (let n = min; n <= max + step / 1000; n = roundToStep(n + step, step)) {
      list.push(roundToStep(n, step));
    }
    return list;
  }, [min, max, step]);

  function setValue(next: number) {
    onChange(Math.min(max, Math.max(min, roundToStep(next, step))));
  }

  return (
    <div className="grid gap-2" role="group" aria-labelledby={labelId}>
      <Label id={labelId}>{label}</Label>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="size-11 shrink-0 rounded-xl sm:size-12 sm:rounded-2xl"
          aria-label={`Decrease ${label.toLowerCase()}`}
          disabled={value == null || value <= min}
          onClick={() => value != null && setValue(value - step)}
        >
          <Minus className="size-5" />
        </Button>

        <div className="min-w-0 flex-1">
          <Select
            value={value != null ? formatMeasure(value, step) : undefined}
            onValueChange={(v) => setValue(Number(v))}
          >
            <SelectTrigger
              className="h-11 min-h-11 w-full min-w-0 rounded-xl text-base sm:h-12 sm:min-h-12 sm:rounded-2xl"
              aria-labelledby={labelId}
            >
              <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {values.map((item) => {
                const key = formatMeasure(item, step);
                return (
                  <SelectItem key={key} value={key}>
                    {key} {unitLabel}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="size-11 shrink-0 rounded-xl sm:size-12 sm:rounded-2xl"
          aria-label={`Increase ${label.toLowerCase()}`}
          disabled={value == null || value >= max}
          onClick={() => value != null && setValue(value + step)}
        >
          <Plus className="size-5" />
        </Button>
      </div>
    </div>
  );
}

const FEET_OPTIONS = [4, 5, 6, 7] as const;
const INCH_OPTIONS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;

/** Height in cm (metric) or total inches (imperial), collected as ft + in when imperial. */
export function HeightPicker({
  units,
  value,
  onChange,
}: {
  units: Units;
  value: number | null;
  onChange: (value: number) => void;
}) {
  const labelId = useId();
  const [feet, setFeet] = useState<number | null>(
    value != null && units === "imperial" ? Math.floor(value / 12) : null,
  );
  const [inches, setInches] = useState<number | null>(
    value != null && units === "imperial" ? value % 12 : null,
  );

  useEffect(() => {
    if (value == null) {
      setFeet(null);
      setInches(null);
      return;
    }
    if (units === "imperial") {
      setFeet(Math.floor(value / 12));
      setInches(value % 12);
    }
  }, [units, value]);

  if (units === "metric") {
    return (
      <MeasurePicker
        label="Height"
        value={value}
        onChange={onChange}
        unitLabel="cm"
        min={140}
        max={210}
        step={1}
      />
    );
  }

  function commit(nextFeet: number | null, nextInches: number | null) {
    setFeet(nextFeet);
    setInches(nextInches);
    if (nextFeet != null && nextInches != null) {
      onChange(nextFeet * 12 + nextInches);
    }
  }

  return (
    <div className="grid gap-2" role="group" aria-labelledby={labelId}>
      <Label id={labelId}>Height</Label>
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <div className="min-w-0">
          <Select
            value={feet != null ? `${feet} ft` : null}
            onValueChange={(v) =>
              commit(Number(String(v).replace(/\s*ft$/, "")), inches)
            }
          >
            <SelectTrigger
              className="h-11 min-h-11 w-full min-w-0 rounded-xl text-base sm:h-12 sm:min-h-12 sm:rounded-2xl"
              aria-label="Height feet"
            >
              <SelectValue placeholder="Feet" />
            </SelectTrigger>
            <SelectContent>
              {FEET_OPTIONS.map((ft) => (
                <SelectItem key={ft} value={`${ft} ft`}>
                  {ft} ft
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0">
          <Select
            value={inches != null ? `${inches} in` : null}
            onValueChange={(v) =>
              commit(feet, Number(String(v).replace(/\s*in$/, "")))
            }
          >
            <SelectTrigger
              className="h-11 min-h-11 w-full min-w-0 rounded-xl text-base sm:h-12 sm:min-h-12 sm:rounded-2xl"
              aria-label="Height inches"
            >
              <SelectValue placeholder="Inches" />
            </SelectTrigger>
            <SelectContent>
              {INCH_OPTIONS.map((inch) => (
                <SelectItem key={inch} value={`${inch} in`}>
                  {inch} in
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {feet != null && inches != null ? (
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {feet}&apos;{inches}&quot;
        </p>
      ) : null}
    </div>
  );
}
