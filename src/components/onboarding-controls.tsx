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
    <div className="grid gap-3" role="group" aria-labelledby={labelId}>
      <Label id={labelId}>{label}</Label>
      <div
        className={`grid gap-2 ${
          columns === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"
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
              className={`min-h-14 rounded-2xl border px-4 py-3 text-left transition ${
                selected
                  ? "border-primary bg-accent text-accent-foreground shadow-sm"
                  : "border-border/80 bg-white/70 hover:bg-muted/70"
              }`}
            >
              <span className="block text-sm font-semibold">{option.label}</span>
              {option.description ? (
                <span className="mt-1 block text-xs leading-snug text-muted-foreground">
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
    ? String(step).split(".")[1]?.length ?? 0
    : 0;
  const rounded = Math.round(value / step) * step;
  return Number(rounded.toFixed(decimals));
}

function formatMeasure(value: number, step: number): string {
  const decimals = String(step).includes(".")
    ? String(step).split(".")[1]?.length ?? 0
    : 0;
  return decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
}

export function MeasurePicker({
  label,
  value,
  onChange,
  unitLabel,
  min,
  max,
  step,
  railStep,
  presets,
  emptyHint = "Not selected yet",
}: {
  label: string;
  value: number | null;
  onChange: (value: number) => void;
  unitLabel: string;
  min: number;
  max: number;
  step: number;
  /** Coarser step for the swipeable chip rail (defaults to step). */
  railStep?: number;
  presets?: number[];
  emptyHint?: string;
}) {
  const labelId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const chipStep = railStep ?? step;

  const values = useMemo(() => {
    const list: number[] = [];
    for (let n = min; n <= max + step / 1000; n = roundToStep(n + step, step)) {
      list.push(roundToStep(n, step));
    }
    return list;
  }, [min, max, step]);

  const railValues = useMemo(() => {
    const list: number[] = [];
    for (
      let n = min;
      n <= max + chipStep / 1000;
      n = roundToStep(n + chipStep, chipStep)
    ) {
      list.push(roundToStep(n, chipStep));
    }
    return list;
  }, [min, max, chipStep]);

  const showRail = railValues.length <= 120;

  function setValue(next: number) {
    const clamped = Math.min(max, Math.max(min, roundToStep(next, step)));
    onChange(clamped);
    requestAnimationFrame(() => {
      const key = formatMeasure(clamped, step);
      const el = listRef.current?.querySelector<HTMLButtonElement>(
        `[data-measure="${key}"]`,
      );
      el?.scrollIntoView({
        inline: "center",
        block: "nearest",
        behavior: "smooth",
      });
    });
  }

  return (
    <div className="grid gap-3" role="group" aria-labelledby={labelId}>
      <Label id={labelId}>{label}</Label>
      <div className="rounded-3xl border border-border/70 bg-white/75 p-4 shadow-sm backdrop-blur">
        <div className="flex items-center justify-center gap-4">
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            className="size-12 rounded-2xl"
            aria-label={`Decrease ${label.toLowerCase()}`}
            disabled={value == null || value <= min}
            onClick={() => value != null && setValue(value - step)}
          >
            <Minus className="size-5" />
          </Button>

          <div className="min-w-28 text-center" aria-live="polite">
            <p className="font-[family-name:var(--font-display)] text-5xl font-semibold tracking-tight text-primary">
              {value == null ? "—" : formatMeasure(value, step)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {value == null ? emptyHint : unitLabel}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            className="size-12 rounded-2xl"
            aria-label={`Increase ${label.toLowerCase()}`}
            disabled={value == null || value >= max}
            onClick={() => value != null && setValue(value + step)}
          >
            <Plus className="size-5" />
          </Button>
        </div>

        {presets && presets.length > 0 ? (
          <div className="mt-4 grid gap-2">
            <p className="text-xs font-medium text-muted-foreground">
              Quick picks
            </p>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => {
                const active = value === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setValue(preset)}
                    className={`min-h-10 rounded-xl px-3 text-sm font-medium transition ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-muted"
                    }`}
                  >
                    {formatMeasure(preset, step)} {unitLabel}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {showRail ? (
          <div
            ref={listRef}
            className="mt-4 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="listbox"
            aria-label={`${label} choices`}
          >
            {railValues.map((item) => {
              const key = formatMeasure(item, chipStep);
              const selected =
                value != null &&
                Math.abs(value - item) < chipStep / 2 + Number.EPSILON;
              return (
                <button
                  key={key}
                  type="button"
                  role="option"
                  data-measure={formatMeasure(roundToStep(item, step), step)}
                  aria-selected={selected}
                  onClick={() => setValue(item)}
                  className={`min-h-11 min-w-12 shrink-0 rounded-2xl px-2 text-sm font-semibold transition ${
                    selected
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-secondary/80 text-secondary-foreground hover:bg-muted"
                  }`}
                >
                  {key}
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="mt-4">
          <Select
            value={value != null ? formatMeasure(value, step) : undefined}
            onValueChange={(v) => setValue(Number(v))}
          >
            <SelectTrigger
              className="w-full min-h-11"
              aria-label={`Choose ${label.toLowerCase()} from list`}
            >
              <SelectValue placeholder="Or choose from the full list" />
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
      </div>
    </div>
  );
}
