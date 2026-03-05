"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format, parseISO } from "date-fns";
import type { ProgressPoint } from "@/lib/actions/progress";

type Props = { data: ProgressPoint[] };

export function ProgressChart({ data }: Props) {
  const [view, setView] = useState<"weight" | "volume">("weight");

  const chartData = data.map((p) => ({
    date: format(parseISO(p.date), "d MMM"),
    weight: p.bestWeightKg,
    volume: p.totalVolume,
  }));

  const prIdx = data.reduce(
    (best, p, i) => (p.bestWeightKg > data[best].bestWeightKg ? i : best),
    0
  );

  return (
    <Card>
      <CardContent className="pt-4 pb-2">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-muted-foreground">
            {view === "weight" ? "Best weight (kg)" : "Total volume (kg)"}
          </p>
          <div className="flex gap-1">
            <Button
              variant={view === "weight" ? "default" : "outline"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setView("weight")}
            >
              Weight
            </Button>
            <Button
              variant={view === "volume" ? "default" : "outline"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setView("volume")}
            >
              Volume
            </Button>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={200}>
          {view === "weight" ? (
            <LineChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                domain={["auto", "auto"]}
              />
              <Tooltip
                contentStyle={{ fontSize: 12 }}
                formatter={(v) => [`${v} kg`, "Weight"]}
              />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={(props) => {
                  const isPR = props.index === prIdx;
                  return (
                    <circle
                      key={props.index}
                      cx={props.cx}
                      cy={props.cy}
                      r={isPR ? 5 : 3}
                      fill={isPR ? "hsl(var(--primary))" : "hsl(var(--primary))"}
                      stroke={isPR ? "hsl(47 96% 53%)" : "hsl(var(--primary))"}
                      strokeWidth={isPR ? 2 : 0}
                    />
                  );
                }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                domain={["auto", "auto"]}
              />
              <Tooltip
                contentStyle={{ fontSize: 12 }}
                formatter={(v) => [`${v} kg`, "Volume"]}
              />
              <Bar dataKey="volume" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>

        <p className="text-[10px] text-muted-foreground text-center mt-2">
          ★ PR dot highlighted in gold
        </p>
      </CardContent>
    </Card>
  );
}
