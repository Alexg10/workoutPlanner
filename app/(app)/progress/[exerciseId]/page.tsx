import { notFound } from "next/navigation";
import Link from "next/link";
import { getExerciseProgress, getExerciseById, getAllExercisesWithPR } from "@/lib/actions/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Trophy } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ProgressChart } from "./progress-chart";

export default async function ExerciseProgressPage({
  params,
}: {
  params: Promise<{ exerciseId: string }>;
}) {
  const { exerciseId } = await params;
  const id = parseInt(exerciseId);

  const [exercise, allWithPR, points] = await Promise.all([
    getExerciseById(id),
    getAllExercisesWithPR(),
    getExerciseProgress(id),
  ]);

  if (!exercise) notFound();

  const meta = allWithPR.find((e) => e.id === id);

  const firstWeight = points[0]?.bestWeightKg ?? null;
  const lastWeight = points.at(-1)?.bestWeightKg ?? null;
  const improvement =
    firstWeight && lastWeight && firstWeight > 0
      ? Math.round(((lastWeight - firstWeight) / firstWeight) * 100)
      : null;

  return (
    <div className="p-4 space-y-5">
      <div className="pt-4 flex items-center gap-3">
        <Link href="/progress">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-xl font-semibold">{exercise.name}</h1>
          <div className="flex items-center gap-2 mt-0.5">
            <Badge variant={exercise.type === "strength" ? "default" : "secondary"} className="text-[10px] py-0">
              {exercise.type}
            </Badge>
            {exercise.muscleGroups.slice(0, 2).map((m) => (
              <span key={m} className="text-xs text-muted-foreground">{m}</span>
            ))}
          </div>
        </div>
      </div>

      {/* PR + stats */}
      {meta && (
        <div className="grid grid-cols-3 gap-2">
          <Card>
            <CardContent className="pt-3 pb-3 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Trophy className="size-3.5 text-yellow-500" />
              </div>
              <p className="text-sm font-bold">
                {meta.pr ? `${meta.pr.bestWeightKg} kg` : "—"}
              </p>
              <p className="text-[10px] text-muted-foreground">PR weight</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-3 pb-3 text-center">
              <p className="text-sm font-bold mt-5">{meta.sessionCount}</p>
              <p className="text-[10px] text-muted-foreground">sessions</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-3 pb-3 text-center">
              <p className="text-sm font-bold mt-5">
                {improvement !== null
                  ? `${improvement > 0 ? "+" : ""}${improvement}%`
                  : "—"}
              </p>
              <p className="text-[10px] text-muted-foreground">progress</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Chart */}
      {points.length >= 2 ? (
        <ProgressChart data={points} />
      ) : points.length === 1 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-sm text-muted-foreground">
              Need at least 2 sessions to show a chart.
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              First logged: {format(parseISO(points[0].date), "d MMM yyyy")} —{" "}
              {points[0].bestWeightKg} kg × {points[0].bestReps}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-sm text-muted-foreground">No data yet.</p>
          </CardContent>
        </Card>
      )}

      {/* Session log */}
      {points.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            Session log
          </h2>
          <div className="space-y-1.5">
            {[...points].reverse().map((p) => (
              <div
                key={p.date}
                className="flex items-center justify-between text-sm py-2 border-b last:border-0"
              >
                <span className="text-muted-foreground text-xs">
                  {format(parseISO(p.date), "EEE d MMM yyyy")}
                </span>
                <div className="text-right">
                  <span className="font-medium">{p.bestWeightKg} kg × {p.bestReps}</span>
                  <span className="text-xs text-muted-foreground ml-2">
                    {p.totalVolume} kg vol.
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
