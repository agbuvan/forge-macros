"use client";

import { pct } from "@/lib/format";
import type { Macros } from "@/lib/types";

interface MacroRingsProps {
  intake: Macros;
  targets: Macros;
}

function Ring({
  value,
  target,
  color,
  size,
  stroke,
}: {
  value: number;
  target: number;
  color: string;
  size: number;
  stroke: number;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const progress = Math.min(value / Math.max(target, 1), 1.15);
  const offset = c * (1 - Math.min(progress, 1));
  const over = value > target;

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        className="text-border/70"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={over ? "#c23b2e" : color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        className="macro-ring-path"
      />
    </svg>
  );
}

export function MacroRings({ intake, targets }: MacroRingsProps) {
  const remaining = Math.round(targets.calories - intake.calories);
  const over = remaining < 0;

  return (
    <div className="relative mx-auto flex h-52 w-52 items-center justify-center">
      <div className="absolute inset-0 flex items-center justify-center">
        <Ring
          value={intake.calories}
          target={targets.calories}
          color="#1f6b4a"
          size={208}
          stroke={12}
        />
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <Ring
          value={intake.protein}
          target={targets.protein}
          color="#0f766e"
          size={168}
          stroke={10}
        />
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <Ring
          value={intake.carbs}
          target={targets.carbs}
          color="#2f8fbf"
          size={130}
          stroke={9}
        />
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <Ring
          value={intake.fat}
          target={targets.fat}
          color="#d97706"
          size={94}
          stroke={8}
        />
      </div>
      <div className="relative z-10 text-center">
        <p className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
          {Math.abs(remaining)}
        </p>
        <p className="text-xs font-medium text-muted-foreground">
          {over ? "over" : "remaining"}
        </p>
      </div>
    </div>
  );
}

export function MacroBars({ intake, targets }: MacroRingsProps) {
  const rows = [
    {
      label: "Protein",
      value: intake.protein,
      target: targets.protein,
      color: "bg-protein",
      unit: "g",
    },
    {
      label: "Carbs",
      value: intake.carbs,
      target: targets.carbs,
      color: "bg-carbs",
      unit: "g",
    },
    {
      label: "Fat",
      value: intake.fat,
      target: targets.fat,
      color: "bg-fat",
      unit: "g",
    },
  ] as const;

  return (
    <div className="grid gap-3">
      {rows.map((row) => (
        <div key={row.label} className="grid gap-1.5">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium">{row.label}</span>
            <span className="text-muted-foreground">
              {Math.round(row.value)}
              <span className="text-foreground/40"> / {Math.round(row.target)}{row.unit}</span>
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-border/60">
            <div
              className={`h-full rounded-full ${row.color} transition-all duration-500`}
              style={{ width: `${pct(row.value, row.target)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
