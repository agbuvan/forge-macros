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

const MIN_AGE = 13;
const MAX_AGE = 100;

type AgePickerProps = {
  value: number | null;
  onChange: (age: number) => void;
};

/** Simple age control: one select, then fine-tune with +/-. */
export function AgePicker({ value, onChange }: AgePickerProps) {
  const labelId = useId();
  const ages = useMemo(
    () =>
      Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => MIN_AGE + i),
    [],
  );

  function setAge(next: number) {
    onChange(Math.min(MAX_AGE, Math.max(MIN_AGE, next)));
  }

  return (
    <div className="grid gap-2" role="group" aria-labelledby={labelId}>
      <Label id={labelId}>Age</Label>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="size-11 shrink-0 rounded-xl sm:size-12 sm:rounded-2xl"
          aria-label="Decrease age"
          disabled={value == null || value <= MIN_AGE}
          onClick={() => value != null && setAge(value - 1)}
        >
          <Minus className="size-5" />
        </Button>

        <Select
          value={value != null ? String(value) : undefined}
          onValueChange={(v) => setAge(Number(v))}
        >
          <SelectTrigger
            className="h-11 min-h-11 flex-1 rounded-xl text-base sm:h-12 sm:min-h-12 sm:rounded-2xl"
            aria-labelledby={labelId}
          >
            <SelectValue placeholder="Select your age" />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {ages.map((age) => (
              <SelectItem key={age} value={String(age)}>
                {age} years old
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="size-11 shrink-0 rounded-xl sm:size-12 sm:rounded-2xl"
          aria-label="Increase age"
          disabled={value == null || value >= MAX_AGE}
          onClick={() => value != null && setAge(value + 1)}
        >
          <Plus className="size-5" />
        </Button>
      </div>
    </div>
  );
}
