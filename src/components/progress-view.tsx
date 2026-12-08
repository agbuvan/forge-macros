"use client";

import { useMemo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { lastNDates } from "@/lib/dates";
import { displayWeight, formatWeight } from "@/lib/format";
import { useForge } from "@/lib/store";
import {
  estimateExpenditure,
  intakeForDate,
  calorieTarget,
} from "@/lib/tdee";

export function ProgressView() {
  const {
    state,
    weightTrendSeries,
    expenditure,
    targets,
    currentWeightKg,
    trendWeightKg,
  } = useForge();

  const calorieSeries = useMemo(() => {
    const dates = lastNDates(14);
    return dates.map((date) => {
      const intake = intakeForDate(state.diary, date).calories;
      const exp = estimateExpenditure(
        state.profile,
        state.diary,
        state.weights,
        date,
      );
      return {
        date: date.slice(5),
        intake: intake > 0 ? Math.round(intake) : null,
        expenditure: Math.round(exp),
        target: calorieTarget(state.profile, exp),
      };
    });
  }, [state.diary, state.profile, state.weights]);

  const weightChart = weightTrendSeries.slice(-30).map((row) => ({
    date: row.date.slice(5),
    scale: displayWeight(row.weight, state.profile.units),
    trend: displayWeight(row.trend, state.profile.units),
  }));

  const loggedDays = new Set(state.diary.map((d) => d.date)).size;
  const startWeight = weightTrendSeries[0]?.weight;
  const delta =
    currentWeightKg != null && startWeight != null
      ? currentWeightKg - startWeight
      : null;

  return (
    <div className="space-y-6 pb-4 md:pb-0">
      <header className="forge-rise pt-2">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
          Progress
        </h1>
        <p className="text-sm text-muted-foreground">
          Trend weight and adaptive expenditure over time
        </p>
      </header>

      <section className="forge-rise forge-rise-delay-1 forge-stats-grid">
        <Stat
          label="Trend weight"
          value={
            trendWeightKg != null
              ? formatWeight(trendWeightKg, state.profile.units)
              : "—"
          }
        />
        <Stat
          label="Expenditure"
          value={`${Math.round(expenditure)} kcal`}
        />
        <Stat
          label="Calorie target"
          value={`${Math.round(targets.calories)} kcal`}
        />
        <Stat
          label="Change since start"
          value={
            delta == null
              ? "—"
              : Math.abs(delta) < 0.05
                ? "No change"
                : `${delta > 0 ? "+" : "−"}${formatWeight(Math.abs(delta), state.profile.units)}`
          }
        />
      </section>

      <div className="forge-panel-grid">
        <section className="forge-rise forge-rise-delay-2 rounded-3xl border border-border/70 bg-white/75 p-4 shadow-sm backdrop-blur">
          <h2 className="mb-3 font-semibold">Weight trend</h2>
          {weightChart.length < 2 ? (
            <EmptyChart message="Log at least two weigh-ins to see your trend line." />
          ) : (
            <div className="h-56 w-full md:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d5e0d6" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis
                    domain={["dataMin - 1", "dataMax + 1"]}
                    tick={{ fontSize: 11 }}
                    width={40}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="scale"
                    name="Scale"
                    stroke="#94a3b8"
                    strokeWidth={1.5}
                    dot={{ r: 2 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="trend"
                    name="Trend"
                    stroke="#1f6b4a"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="forge-rise forge-rise-delay-3 rounded-3xl border border-border/70 bg-white/75 p-4 shadow-sm backdrop-blur">
          <h2 className="mb-1 font-semibold">Intake vs expenditure</h2>
          <p className="mb-3 text-xs text-muted-foreground">
            {loggedDays} days logged · green is estimated burn
          </p>
          <div className="h-56 w-full md:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={calorieSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d5e0d6" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} width={40} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="intake"
                  name="Intake"
                  stroke="#2f8fbf"
                  strokeWidth={2}
                  connectNulls={false}
                  dot={{ r: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="expenditure"
                  name="Expenditure"
                  stroke="#1f6b4a"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  name="Target"
                  stroke="#d97706"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-white/70 p-4 backdrop-blur">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
        {value}
      </p>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-40 items-center justify-center rounded-2xl bg-secondary/40 px-6 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}
