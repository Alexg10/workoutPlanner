import Link from "next/link";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { ArrowRight } from "lucide-react";
import { getMuscleRecencyMap, getProgress } from "@/lib/actions/progress";
import { BodyMap } from "@/components/body-map";
import { Sparkline } from "@/components/sparkline";
import { availableMetrics, formatChange, formatValue, METRICS } from "@/lib/progress-series";

export default async function ProgressPage() {
  const [exercises, recencyMap] = await Promise.all([getProgress(), getMuscleRecencyMap()]);

  // Mobility has no load or reps to follow. Most recently trained first.
  const strength = exercises
    .filter((e) => e.type === "strength")
    .sort((a, b) => {
      const [last, other] = [a, b].map((e) => e.points[e.points.length - 1]);
      return other.date.localeCompare(last.date) || other.sessionId - last.sessionId;
    });

  return (
    <div className="space-y-3 p-4 pb-8">
      <h1 className="pt-4 pb-1 text-4xl font-extrabold tracking-tight">Progrès</h1>

      {strength.length === 0 ? (
        <div className="rounded-[2rem] bg-lemon p-5 text-ink">
          <p className="text-2xl leading-tight font-extrabold">Tes courbes commencent ici</p>
          <p className="mt-2 text-base font-semibold">
            Valide des séries et termine une séance : chaque exercice aura son graphique.
          </p>
          <Link
            href="/session/new"
            className="mt-4 flex h-14 items-center justify-center rounded-full bg-ink text-lg font-extrabold text-white"
          >
            Nouvelle séance
          </Link>
        </div>
      ) : (
        <ul className="space-y-2">
          {strength.map((ex) => {
            const metric = availableMetrics(ex.points)[0];
            const latest = ex.points[ex.points.length - 1];
            const change = formatChange(ex.points, metric);
            return (
              <li key={ex.id}>
                <Link
                  href={`/progress/${ex.id}`}
                  className="block rounded-[2rem] bg-card p-5 transition-transform active:scale-[0.98]"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-lg font-extrabold">{ex.name}</span>
                    <ArrowRight className="size-5 shrink-0 text-muted-foreground" />
                  </span>
                  <span className="mt-2 flex items-end justify-between gap-3">
                    <span>
                      <span className="block text-4xl leading-none font-black tracking-tight tabular-nums">
                        {formatValue(latest[metric], metric)}
                      </span>
                      <span className="mt-2 block text-sm font-semibold text-muted-foreground">
                        {METRICS[metric].label},{" "}
                        {format(parseISO(latest.date), "d MMM", { locale: fr })}
                      </span>
                    </span>
                    <Sparkline values={ex.points.map((p) => p[metric])} />
                  </span>
                  <span className="mt-3 inline-block rounded-full bg-secondary px-3 py-1 text-sm font-bold">
                    {change === null
                      ? "1 séance, la courbe démarre à la 2e"
                      : `${change} sur ${ex.points.length} séances`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <section className="rounded-[2rem] bg-card p-5">
        <h2 className="mb-4 text-xl font-extrabold">Muscles travaillés</h2>
        <BodyMap recencyMap={recencyMap} />
      </section>
    </div>
  );
}
