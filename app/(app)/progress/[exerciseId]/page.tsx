import { notFound } from "next/navigation";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { ArrowLeft } from "lucide-react";
import { getExerciseById, getProgress } from "@/lib/actions/progress";
import { VideoLink } from "@/components/video-link";
import { muscleLabel } from "@/lib/muscles";
import { ProgressChart } from "./progress-chart";

export default async function ExerciseProgressPage({
  params,
}: {
  params: Promise<{ exerciseId: string }>;
}) {
  const id = parseInt((await params).exerciseId);
  if (Number.isNaN(id)) notFound();

  const [exercise, [progress]] = await Promise.all([getExerciseById(id), getProgress(id)]);
  if (!exercise) notFound();
  const points = progress?.points ?? [];

  return (
    <div className="space-y-4 p-4 pb-8">
      <header className="flex items-center gap-3 pt-4">
        <Link
          href="/progress"
          aria-label="Retour aux progrès"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl leading-tight font-extrabold">{exercise.name}</h1>
          <p className="text-sm text-muted-foreground">
            {exercise.muscleGroups.map(muscleLabel).join(", ")}
          </p>
        </div>
        <VideoLink exercise={exercise} compact />
      </header>

      {points.length === 0 ? (
        <p className="rounded-[2rem] bg-card p-5 text-base font-semibold">
          Aucune série enregistrée dans une séance terminée.
        </p>
      ) : (
        <>
          <ProgressChart points={points} />

          <section className="rounded-[2rem] bg-card p-5">
            <h2 className="text-xl font-extrabold">Séances</h2>
            <ul className="mt-2 divide-y">
              {[...points].reverse().map((p) => (
                <li key={p.sessionId}>
                  <Link
                    href={`/session/${p.sessionId}/review`}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <span className="text-sm font-semibold text-muted-foreground">
                      {format(parseISO(p.date), "EEE d MMM yyyy", { locale: fr })}
                    </span>
                    <span className="text-right tabular-nums">
                      <span className="block text-base font-extrabold">
                        {p.bestWeightKg > 0
                          ? `${p.bestWeightKg.toLocaleString("fr-FR")} kg × ${p.bestReps}`
                          : `${p.bestReps} reps`}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {p.totalReps} reps
                        {p.totalVolume > 0 && `, ${p.totalVolume.toLocaleString("fr-FR")} kg de volume`}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
