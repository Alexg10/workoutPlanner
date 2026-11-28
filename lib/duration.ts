// Session length estimate, shared by the AI planner and the planning screen.

const SET_SECONDS = 45;
const SETUP_SECONDS = 30; // adjusting the next station
const MOBILITY_SECONDS = 5 * 60;
export const BETWEEN_EXERCISES_SECONDS = 90;
const TYPICAL_REST_SECONDS = 60;

/** Rest after a set: the heavier the set (fewer reps), the longer. */
export function restAfterSet(reps: number) {
  if (reps <= 6) return 90;
  if (reps <= 11) return 60;
  return 45;
}

export const MIN_MINUTES = 15;
export const MAX_MINUTES = 120;

type PlannedSet = { plannedReps?: number | null; reps?: number };
type Block = { isMobilityBlock: boolean; sets: PlannedSet[] };

export function estimateMinutes(blocks: Block[]) {
  const seconds = blocks.reduce((total, block) => {
    if (block.isMobilityBlock) return total + MOBILITY_SECONDS;
    const work = block.sets.reduce((sum, set, i) => {
      const rest =
        i === block.sets.length - 1
          ? BETWEEN_EXERCISES_SECONDS
          : restAfterSet(set.plannedReps ?? set.reps ?? 10);
      return sum + SET_SECONDS + rest;
    }, 0);
    return total + SETUP_SECONDS + work;
  }, 0);
  return Math.round(seconds / 60);
}

export function clampMinutes(minutes: number) {
  if (!Number.isFinite(minutes)) return 45;
  return Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, Math.round(minutes)));
}

/** Rough number of strength sets and exercises that fill the time available. */
export function sessionBudget(minutes: number) {
  const exercises = Math.min(8, Math.max(2, Math.round(minutes / 10)));
  const perSet = SET_SECONDS + TYPICAL_REST_SECONDS;
  const perExercise = SETUP_SECONDS + BETWEEN_EXERCISES_SECONDS - TYPICAL_REST_SECONDS;
  const strengthSeconds = minutes * 60 - MOBILITY_SECONDS - exercises * perExercise;
  const sets = Math.min(
    exercises * 5,
    Math.max(4, Math.floor(strengthSeconds / perSet))
  );
  return { exercises, sets };
}

/**
 * Trims a plan that runs over: first removes sets from the longest exercise
 * (down to 2), then drops the last strength exercise.
 */
export function fitToDuration<T extends Block>(blocks: T[], minutes: number): T[] {
  const plan = blocks.map((b) => ({ ...b, sets: [...b.sets] }));
  while (estimateMinutes(plan) > minutes) {
    const strength = plan.filter((b) => !b.isMobilityBlock);
    const longest = [...strength].reverse().sort((a, b) => b.sets.length - a.sets.length)[0];
    if (longest && longest.sets.length > 2) longest.sets.pop();
    else if (strength.length > 1) plan.splice(plan.lastIndexOf(strength[strength.length - 1]), 1);
    else break;
  }
  return plan;
}
