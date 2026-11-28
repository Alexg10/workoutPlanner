"use server";

import { db } from "@/db";
import { sessions, sessionExercises, sets, exercises } from "@/db/schema";
import { eq, and, asc, inArray, isNull } from "drizzle-orm";
import { buildProgress, type ProgressPoint } from "@/lib/progress-series";

export type MuscleRecencyMap = Record<string, string>; // muscleGroup -> most recent session date (yyyy-MM-dd)

export async function getMuscleRecencyMap(): Promise<MuscleRecencyMap> {
  const completedSessions = await db
    .select({ id: sessions.id, date: sessions.date })
    .from(sessions)
    .where(eq(sessions.status, "completed"));

  if (completedSessions.length === 0) return {};

  const completedIds = completedSessions.map((s) => s.id);
  const dateMap = new Map(completedSessions.map((s) => [s.id, s.date]));

  const ses = await db
    .select({ sessionId: sessionExercises.sessionId, exerciseId: sessionExercises.exerciseId })
    .from(sessionExercises)
    .where(inArray(sessionExercises.sessionId, completedIds));

  const exerciseIds = [...new Set(ses.map((se) => se.exerciseId))];
  if (exerciseIds.length === 0) return {};

  const exs = await db
    .select({ id: exercises.id, muscleGroups: exercises.muscleGroups })
    .from(exercises)
    .where(inArray(exercises.id, exerciseIds));

  const muscleGroupsMap = new Map(exs.map((e) => [e.id, e.muscleGroups]));

  const recencyMap: MuscleRecencyMap = {};
  for (const se of ses) {
    const date = dateMap.get(se.sessionId);
    if (!date) continue;
    const muscleGroups = muscleGroupsMap.get(se.exerciseId) ?? [];
    for (const mg of muscleGroups) {
      if (!recencyMap[mg] || date > recencyMap[mg]) {
        recencyMap[mg] = date;
      }
    }
  }

  return recencyMap;
}

export type ExerciseProgress = {
  id: number;
  name: string;
  type: "strength" | "mobility";
  muscleGroups: string[];
  /** One point per completed session with at least one logged set, oldest first */
  points: ProgressPoint[];
};

/** Progress of every exercise done at least once, or of a single one. */
export async function getProgress(exerciseId?: number): Promise<ExerciseProgress[]> {
  const rows = await db
    .select({
      exerciseId: exercises.id,
      name: exercises.name,
      type: exercises.type,
      muscleGroups: exercises.muscleGroups,
      sessionId: sessions.id,
      date: sessions.date,
      reps: sets.actualReps,
      weightKg: sets.actualWeightKg,
    })
    .from(sets)
    .innerJoin(sessionExercises, eq(sets.sessionExerciseId, sessionExercises.id))
    .innerJoin(sessions, eq(sessionExercises.sessionId, sessions.id))
    .innerJoin(exercises, eq(sessionExercises.exerciseId, exercises.id))
    .where(
      and(
        eq(sessions.status, "completed"),
        eq(sets.isCompleted, true),
        isNull(exercises.deletedAt),
        exerciseId === undefined ? undefined : eq(exercises.id, exerciseId)
      )
    )
    .orderBy(asc(sessions.date), asc(sessions.id), asc(sets.setNumber));

  return buildProgress(rows);
}

export async function getExerciseById(id: number) {
  const [ex] = await db.select().from(exercises).where(eq(exercises.id, id));
  return ex ?? null;
}
