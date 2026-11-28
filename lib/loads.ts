// A weighted exercise should never be proposed at 0 kg.

const BODYWEIGHT = /\b(pull-?ups?|chin-?ups?|dips?|push-?ups?|plank|crunch|burpees?|pompes?|tractions?|gainage)\b/i;

/** Cautious first loads in kg, used until the exercise has been logged once. */
const STARTING_KG: Record<string, number> = {
  squat: 30,
  deadlift: 40,
  "bench press": 20,
  "overhead press": 20,
  "barbell row": 20,
  "romanian deadlift": 30,
  "hip thrust": 30,
  "incline bench press": 20,
  "lat pulldown": 30,
  "seated cable row": 30,
  "tricep pushdown": 10,
  "bicep curl": 8,
  "leg press": 50,
  "leg curl": 20,
  "calf raise": 20,
  "lateral raise": 5,
  "face pull": 10,
  "bulgarian split squat": 8,
};
const DEFAULT_KG = 5;

export function isBodyweight(exerciseName: string) {
  return BODYWEIGHT.test(exerciseName);
}

/**
 * The load to propose for a strength exercise: the suggested one when it makes
 * sense, a starting load otherwise. Bodyweight exercises may stay at 0.
 */
export function proposedLoad(exerciseName: string, suggestedKg: number) {
  if (suggestedKg > 0) return suggestedKg;
  if (isBodyweight(exerciseName)) return 0;
  return STARTING_KG[exerciseName.toLowerCase()] ?? DEFAULT_KG;
}
