"use client";

import { Minus, Plus } from "lucide-react";
import { useId, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  columns?: 2 | 3;
}) {
  const labelId = useId();
  return (
    <div className="grid gap-2" role="group" aria-labelledby={labelId}>
      <Label id={labelId}>{label}</Label>
      <div
        className={`grid gap-2 ${
          columns === 3
            ? "grid-cols-3"
            : "grid-cols-1 sm:grid-cols-2"
        }`}
      >
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.value)}
              className={`min-h-12 rounded-2xl border px-3 py-2.5 text-left transition ${
                selected
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border/80 bg-white/70 hover:bg-muted/70"
              }`}
            >
              <span className="block text-sm font-semibold">{option.label}</span>
              {option.description ? (
                <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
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
          className="size-12 shrink-0 rounded-2xl"
          aria-label={`Decrease ${label.toLowerCase()}`}
          disabled={value == null || value <= min}
          onClick={() => value != null && setValue(value - step)}
        >
          <Minus className="size-5" />
        </Button>

        <Select
          value={value != null ? formatMeasure(value, step) : undefined}
          onValueChange={(v) => setValue(Number(v))}
        >
          <SelectTrigger
            className="h-12 min-h-12 flex-1 rounded-2xl text-base"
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

        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="size-12 shrink-0 rounded-2xl"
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
