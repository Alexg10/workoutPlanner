"use client";

import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import {
  availableMetrics,
  formatChange,
  formatValue,
  METRICS,
  type Metric,
  type ProgressPoint,
} from "@/lib/progress-series";
import { cn } from "@/lib/utils";

const INK = "#17171a";
const SURFACES: Record<Metric, { className: string; hex: string }> = {
  bestWeightKg: { className: "bg-lemon", hex: "#f6d44b" },
  totalVolume: { className: "bg-tangerine", hex: "#f4602f" },
  totalReps: { className: "bg-lilac", hex: "#a9b8f5" },
};

function shortDate(date: string) {
  return format(parseISO(date), "d MMM", { locale: fr });
}

/** One measure at a time: load, volume and reps do not share a scale. */
export function ProgressChart({ points }: { points: ProgressPoint[] }) {
  const metrics = availableMetrics(points);
  const [metric, setMetric] = useState<Metric>(metrics[0]);
  const surface = SURFACES[metric];
  const latest = points[points.length - 1];
  const best = Math.max(...points.map((p) => p[metric]));
  const bestIndex = points.findIndex((p) => p[metric] === best);
  const change = formatChange(points, metric);
  // Indexed so that two sessions on the same day stay distinct
  const data = points.map((p, index) => ({ ...p, index }));
  const tick = { fontSize: 12, fontWeight: 700, fill: INK };

  return (
    <div className="space-y-3">
      {metrics.length > 1 && (
        <div className="flex gap-2" role="group" aria-label="Mesure affichée">
          {metrics.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMetric(m)}
              aria-pressed={m === metric}
              className={cn(
                "h-11 flex-1 rounded-full text-sm font-bold",
                m === metric ? "bg-white text-ink" : "bg-card text-muted-foreground"
              )}
            >
              {METRICS[m].label}
            </button>
          ))}
        </div>
      )}

      <figure className={cn("rounded-[2rem] p-5 text-ink", surface.className)}>
        <figcaption>
          <span className="block text-5xl leading-none font-black tracking-tight tabular-nums">
            {formatValue(latest[metric], metric)}
          </span>
          <span className="mt-2 block text-sm font-bold">
            {METRICS[metric].label} le {shortDate(latest.date)}
            {change && `, ${change} depuis le début`}
          </span>
          <span className="block text-sm font-semibold">
            Record : {formatValue(best, metric)} le {shortDate(points[bestIndex].date)}
          </span>
        </figcaption>

        <div
          className="mt-4"
          role="img"
          aria-label={`${METRICS[metric].label} sur ${points.length} séances, détaillé dans la liste ci-dessous`}
        >
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke={INK} strokeOpacity={0.18} />
              <XAxis
                dataKey="index"
                tickFormatter={(i: number) => shortDate(points[i].date)}
                tick={tick}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                padding={{ left: 12, right: 12 }}
                minTickGap={16}
              />
              <YAxis
                width={44}
                tick={tick}
                tickLine={false}
                axisLine={false}
                domain={[
                  (min: number) => Math.max(0, Math.floor(min * 0.9)),
                  (max: number) => Math.ceil(max * 1.1) || 1,
                ]}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ stroke: INK, strokeWidth: 1 }}
                content={({ active, payload }) => {
                  const p = payload?.[0]?.payload as ProgressPoint | undefined;
                  if (!active || !p) return null;
                  return (
                    <div className="rounded-2xl bg-ink px-4 py-2 text-sm text-white">
                      <p className="font-extrabold">{formatValue(p[metric], metric)}</p>
                      <p className="font-semibold">{shortDate(p.date)}</p>
                    </div>
                  );
                }}
              />
              <Line
                type="linear"
                dataKey={metric}
                stroke={INK}
                strokeWidth={3}
                isAnimationActive={false}
                dot={{ r: 5, fill: INK, stroke: surface.hex, strokeWidth: 2 }}
                activeDot={{ r: 8, fill: INK, stroke: "#ffffff", strokeWidth: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {points.length === 1 && (
          <p className="mt-2 text-sm font-bold">La courbe se dessinera dès la prochaine séance.</p>
        )}
      </figure>
    </div>
  );
}
