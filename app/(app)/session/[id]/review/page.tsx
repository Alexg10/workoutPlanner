import { notFound } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/actions/sessions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Trophy, Clock, Dumbbell, CheckCircle2, ArrowLeft } from "lucide-react";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { SessionFeedback } from "@/components/session-feedback";

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession(parseInt(id));
  if (!session) notFound();

  const completedSets = session.exercises.flatMap((ex) =>
    ex.sets.filter((s) => s.isCompleted)
  );

  const totalVolume = completedSets.reduce(
    (sum, s) =>
      sum + (s.actualReps ?? 0) * parseFloat(s.actualWeightKg ?? "0"),
    0
  );

  const prSets = session.exercises.flatMap((ex) =>
    ex.sets
      .filter((s) => s.isCompleted && s.actualWeightKg)
      .map((s) => ({ ...s, exerciseName: ex.exercise.name }))
  );

  const feelingLabel = {
    great: "En pleine forme",
    okay: "Ça allait",
    tired: "Fatigué",
  };
  const totalSets = session.exercises.flatMap((ex) =>
    ex.isMobilityBlock ? [] : ex.sets
  ).length;

  return (
    <div className="p-4 pb-8 space-y-5">
      <div className="pt-4 flex items-center gap-3">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon" aria-label="Retour">
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-xl font-semibold">Bilan de la séance</h1>
          <p className="text-xs text-muted-foreground">
            {format(parseISO(session.date), "EEEE d MMMM", { locale: fr })}
          </p>
        </div>
      </div>

      {session.status === "completed" && (
        <SessionFeedback
          sessionId={session.id}
          initialFeedback={session.feedback}
          doneSets={completedSets.length}
          totalSets={totalSets}
        />
      )}

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2">
        <Card>
          <CardContent className="pt-3 pb-3 text-center">
            <Clock className="size-4 mx-auto mb-1 text-muted-foreground" />
            <p className="text-sm font-bold">
              {session.durationSeconds
                ? `${Math.round(session.durationSeconds / 60)}m`
                : "—"}
            </p>
            <p className="text-[10px] text-muted-foreground">durée</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-3 pb-3 text-center">
            <Dumbbell className="size-4 mx-auto mb-1 text-muted-foreground" />
            <p className="text-sm font-bold">{completedSets.length}</p>
            <p className="text-[10px] text-muted-foreground">séries faites</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-3 pb-3 text-center">
            <CheckCircle2 className="size-4 mx-auto mb-1 text-muted-foreground" />
            <p className="text-sm font-bold">
              {Math.round(totalVolume).toLocaleString("fr-FR")} kg
            </p>
            <p className="text-[10px] text-muted-foreground">volume total</p>
          </CardContent>
        </Card>
      </div>

      {/* Feeling check */}
      {session.feelingCheck && (
        <Card>
          <CardContent className="pt-3 pb-3 flex items-center gap-2">
            <p className="text-sm text-muted-foreground">
              À mi-séance : {feelingLabel[session.feelingCheck]}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Exercises detail */}
      <div>
        <h2 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">
          Exercices
        </h2>
        <div className="space-y-3">
          {session.exercises.map((ex) => {
            const doneSets = ex.sets.filter((s) => s.isCompleted);
            const hasPR = doneSets.some(
              (s) => s.actualWeightKg && s.actualReps
              // Note: PR detection is approximate here; full check is in the execute flow
            );

            return (
              <Card key={ex.id}>
                <CardHeader className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-sm font-medium">
                      {ex.exercise.name}
                    </CardTitle>
                    <Badge
                      variant={ex.isMobilityBlock ? "secondary" : "outline"}
                      className="text-[10px] py-0"
                    >
                      {ex.isMobilityBlock ? "mobilité" : "force"}
                    </Badge>
                  </div>
                </CardHeader>
                {!ex.isMobilityBlock && doneSets.length > 0 && (
                  <CardContent className="px-4 pb-3 pt-0 space-y-1">
                    <Separator className="mb-2" />
                    {doneSets.map((s, i) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-muted-foreground text-xs">
                          Série {s.setNumber}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">
                            {s.actualReps} × {parseFloat(s.actualWeightKg ?? "0")} kg
                          </span>
                          {s.actualWeightKg &&
                            parseFloat(s.actualWeightKg) >
                              parseFloat(s.plannedWeightKg ?? "0") &&
                            parseFloat(s.plannedWeightKg ?? "0") > 0 && (
                              <Trophy className="size-3 text-yellow-500" />
                            )}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                )}
                {ex.isMobilityBlock && (
                  <CardContent className="px-4 pb-3 pt-0">
                    <Separator className="mb-2" />
                    <p className="text-xs text-muted-foreground">
                      {ex.mobilityDone ? "Fait" : "Non fait"}
                    </p>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      <div className="flex gap-2 pb-4">
        <Link href="/dashboard" className="flex-1">
          <Button variant="outline" className="w-full">
            Accueil
          </Button>
        </Link>
        <Link href="/session/new" className="flex-1">
          <Button className="w-full">Nouvelle séance</Button>
        </Link>
      </div>
    </div>
  );
}
