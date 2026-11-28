"use client";

import { Loader2, Plus, Undo2 } from "lucide-react";
import type { Replacement } from "@/lib/actions/ai";
import { muscleLabel } from "@/lib/muscles";
import { VideoLink } from "@/components/video-link";

export function ReplacementCard({
  removedName,
  options,
  onChoose,
  onUndo,
  onDrop,
}: {
  removedName: string;
  /** null while the suggestions are loading */
  options: Replacement[] | null;
  onChoose: (option: Replacement) => void;
  onUndo: () => void;
  onDrop: () => void;
}) {
  return (
    <section className="rounded-[2rem] bg-lilac p-4 text-ink" aria-live="polite">
      <h3 className="px-1 text-lg leading-snug font-extrabold">
        Remplacer {removedName}
      </h3>

      {options === null ? (
        <p className="mt-3 flex items-center gap-2 px-1 text-sm font-bold">
          <Loader2 className="size-5 animate-spin" /> Recherche de deux exercices
        </p>
      ) : options.length === 0 ? (
        <p className="mt-3 px-1 text-sm font-bold">Aucun autre exercice disponible.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {options.map((option) => {
            const set = option.sets[0];
            return (
              <li key={option.exercise.id} className="rounded-3xl bg-ink p-2 text-white">
                <button
                  type="button"
                  onClick={() => onChoose(option)}
                  className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-transform active:scale-[0.98]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-extrabold">{option.exercise.name}</span>
                    <span className="block text-sm text-muted-foreground">
                      {option.exercise.muscleGroups.map(muscleLabel).join(", ")}
                    </span>
                    {!option.isMobilityBlock && (
                      <span className="mt-1 block text-sm font-bold text-lemon tabular-nums">
                        {option.sets.length} × {set.plannedReps}
                        {set.plannedWeightKg > 0 ? ` à ${set.plannedWeightKg} kg` : " au poids du corps"}
                      </span>
                    )}
                    {option.reason && <span className="mt-1 block text-sm">{option.reason}</span>}
                  </span>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-ink">
                    <Plus className="size-6" strokeWidth={3} />
                  </span>
                </button>
                <VideoLink exercise={option.exercise} className="mt-1 w-full" />
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onUndo}
          className="flex h-12 items-center justify-center gap-2 rounded-full border-2 border-ink text-sm font-bold"
        >
          <Undo2 className="size-4" /> Annuler
        </button>
        <button
          type="button"
          onClick={onDrop}
          className="h-12 rounded-full border-2 border-ink text-sm font-bold"
        >
          Retirer sans remplacer
        </button>
      </div>
    </section>
  );
}
