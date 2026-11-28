// Turns the last attempt at an exercise into a suggested load for the next one.
// Computed here so the rule does not depend on the model getting arithmetic right.

export type LoggedSet = {
  plannedReps: number | null;
  plannedWeightKg: string | null;
  actualReps: number | null;
  actualWeightKg: string | null;
  isCompleted: boolean;
};

const COMPOUND = /squat|deadlift|bench|press|row/i;
const PLATE = 1.25;

export type Attempt = {
  plannedSets: number;
  doneSets: number;
  reps: number[];
  weightKg: number;
  outcome: "success" | "partial" | "failed";
  nextWeightKg: number;
};

/** Returns null when no set was logged, so there is nothing to learn from. */
export function reviewAttempt(exerciseName: string, sets: LoggedSet[]): Attempt | null {
  const done = sets.filter((s) => s.isCompleted);
  if (done.length === 0) return null;

  const weightKg = Math.max(...done.map((s) => parseFloat(s.actualWeightKg ?? "0")));
  const plannedReps = done.reduce((total, s) => total + (s.plannedReps ?? 0), 0);
  const actualReps = done.reduce((total, s) => total + (s.actualReps ?? 0), 0);
  const onTarget = done.every(
    (s) =>
      (s.actualReps ?? 0) >= (s.plannedReps ?? 0) &&
      parseFloat(s.actualWeightKg ?? "0") >= parseFloat(s.plannedWeightKg ?? "0")
  );

  // Clearly short on reps: lighten. Everything done on target: add load. Otherwise: hold.
  const outcome =
    plannedReps > 0 && actualReps < plannedReps * 0.8
      ? "failed"
      : onTarget && done.length === sets.length
        ? "success"
        : "partial";

  let nextWeightKg = weightKg;
  if (weightKg > 0 && outcome === "success") {
    nextWeightKg = weightKg + (COMPOUND.test(exerciseName) ? 2 * PLATE : PLATE);
  } else if (weightKg > 0 && outcome === "failed") {
    nextWeightKg = Math.max(PLATE, Math.floor((weightKg * 0.95) / PLATE) * PLATE);
  }

  return {
    plannedSets: sets.length,
    doneSets: done.length,
    reps: done.map((s) => s.actualReps ?? 0),
    weightKg,
    outcome,
    nextWeightKg,
  };
}
