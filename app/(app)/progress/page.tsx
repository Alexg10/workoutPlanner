import Link from "next/link";
import { getAllExercisesWithPR, getMuscleRecencyMap } from "@/lib/actions/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, ChevronRight } from "lucide-react";
import { format, parseISO } from "date-fns";
import { BodyMap } from "@/components/body-map";

export default async function ProgressPage() {
  const [exercises, recencyMap] = await Promise.all([
    getAllExercisesWithPR(),
    getMuscleRecencyMap(),
  ]);

  const strength = exercises.filter((e) => e.type === "strength");
  const mobility = exercises.filter((e) => e.type === "mobility");

  function ExerciseGroup({ title, items }: { title: string; items: typeof exercises }) {
    if (items.length === 0) return null;
    return (
      <div>
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
          {title}
        </h2>
        <div className="space-y-2">
          {items.map((ex) => (
            <Link key={ex.id} href={`/progress/${ex.id}`}>
              <Card className="hover:bg-muted/50 transition-colors">
                <CardContent className="py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate">{ex.name}</p>
                      {ex.pr && <Trophy className="size-3.5 text-yellow-500 shrink-0" />}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      {ex.pr ? (
                        <p className="text-xs text-muted-foreground">
                          PR: <span className="font-medium text-foreground">{ex.pr.bestWeightKg} kg × {ex.pr.bestReps}</span>
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground">No strength data</p>
                      )}
                      <span className="text-xs text-muted-foreground">·</span>
                      <p className="text-xs text-muted-foreground">
                        {ex.sessionCount} session{ex.sessionCount !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {ex.lastDate && (
                      <span className="text-xs text-muted-foreground">
                        {format(parseISO(ex.lastDate), "d MMM")}
                      </span>
                    )}
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-5 pb-6">
      <div className="pt-4">
        <h1 className="text-2xl font-bold">Progress</h1>
        <p className="text-sm text-muted-foreground">
          {exercises.length} exercise{exercises.length !== 1 ? "s" : ""} tracked
        </p>
      </div>

      {/* Muscle recency map */}
      <div className="bg-card rounded-2xl p-4 border border-border/50">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
          Muscle coverage
        </p>
        <BodyMap recencyMap={recencyMap} />
      </div>

      {exercises.length > 0 && (
        <>
          <ExerciseGroup title="Strength" items={strength} />
          <ExerciseGroup title="Mobility" items={mobility} />
        </>
      )}

      {exercises.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-8">
          Complete sessions to track muscle coverage and exercise progress.
        </p>
      )}
    </div>
  );
}
