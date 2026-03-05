"use server";

import { db } from "@/db";
import { sessions, sessionExercises, sets, personalRecords, exercises } from "@/db/schema";
import { eq, and, inArray, isNull } from "drizzle-orm";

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

export type ProgressPoint = {
  date: string;
  bestWeightKg: number;
  totalVolume: number;
  bestReps: number;
};

export type ExerciseWithPR = {
  id: number;
  name: string;
  type: "strength" | "mobility";
  muscleGroups: string[];
  pr: { bestWeightKg: number; bestReps: number; achievedAt: string } | null;
  sessionCount: number;
  lastDate: string | null;
};

export async function getExerciseProgress(exerciseId: number): Promise<ProgressPoint[]> {
  // Get all session_exercises for this exercise
  const ses = await db
    .select({ id: sessionExercises.id, sessionId: sessionExercises.sessionId })
    .from(sessionExercises)
    .where(eq(sessionExercises.exerciseId, exerciseId));

  if (ses.length === 0) return [];

  const sessionIds = ses.map((se) => se.sessionId);
  const completedSessions = await db
    .select({ id: sessions.id, date: sessions.date })
    .from(sessions)
    .where(and(inArray(sessions.id, sessionIds), eq(sessions.status, "completed")));

  if (completedSessions.length === 0) return [];

  const completedSessionIds = new Set(completedSessions.map((s) => s.id));
  const dateMap = new Map(completedSessions.map((s) => [s.id, s.date]));
  const relevantSes = ses.filter((se) => completedSessionIds.has(se.sessionId));

  const seIds = relevantSes.map((se) => se.id);
  const setRows = await db
    .select()
    .from(sets)
    .where(and(inArray(sets.sessionExerciseId, seIds), eq(sets.isCompleted, true)));

  // Group by session, compute best weight and total volume
  const bySession = new Map<number, { date: string; weightKgs: number[]; volumes: number[]; reps: number[] }>();
  for (const se of relevantSes) {
    const date = dateMap.get(se.sessionId);
    if (!date) continue;
    bySession.set(se.id, { date, weightKgs: [], volumes: [], reps: [] });
  }

  for (const s of setRows) {
    const entry = bySession.get(s.sessionExerciseId);
    if (!entry) continue;
    const w = parseFloat(s.actualWeightKg ?? "0");
    const r = s.actualReps ?? 0;
    entry.weightKgs.push(w);
    entry.volumes.push(w * r);
    entry.reps.push(r);
  }

  const points: ProgressPoint[] = [];
  for (const [, entry] of bySession) {
    if (entry.weightKgs.length === 0) continue;
    const bestIdx = entry.weightKgs.indexOf(Math.max(...entry.weightKgs));
    points.push({
      date: entry.date,
      bestWeightKg: entry.weightKgs[bestIdx],
      totalVolume: Math.round(entry.volumes.reduce((a, b) => a + b, 0)),
      bestReps: entry.reps[bestIdx],
    });
  }

  return points.sort((a, b) => a.date.localeCompare(b.date));
}

export async function getAllExercisesWithPR(): Promise<ExerciseWithPR[]> {
  const allExercises = await db
    .select()
    .from(exercises)
    .where(isNull(exercises.deletedAt));

  if (allExercises.length === 0) return [];

  const prs = await db.select().from(personalRecords);
  const prMap = new Map(prs.map((pr) => [pr.exerciseId, pr]));

  // Count sessions per exercise
  const ses = await db
    .select({ exerciseId: sessionExercises.exerciseId, sessionId: sessionExercises.sessionId })
    .from(sessionExercises);

  const completedSessionIds = new Set(
    (await db.select({ id: sessions.id }).from(sessions).where(eq(sessions.status, "completed"))).map((s) => s.id)
  );

  const countMap = new Map<number, { count: number; lastSessionId: number }>();
  for (const se of ses) {
    if (!completedSessionIds.has(se.sessionId)) continue;
    const entry = countMap.get(se.exerciseId) ?? { count: 0, lastSessionId: 0 };
    entry.count++;
    if (se.sessionId > entry.lastSessionId) entry.lastSessionId = se.sessionId;
    countMap.set(se.exerciseId, entry);
  }

  const sessionDates = new Map(
    (await db.select({ id: sessions.id, date: sessions.date }).from(sessions)).map((s) => [s.id, s.date])
  );

  return allExercises
    .filter((e) => (countMap.get(e.id)?.count ?? 0) > 0)
    .map((e) => {
      const pr = prMap.get(e.id);
      const stats = countMap.get(e.id);
      return {
        id: e.id,
        name: e.name,
        type: e.type,
        muscleGroups: e.muscleGroups,
        pr: pr
          ? {
              bestWeightKg: parseFloat(pr.bestWeightKg ?? "0"),
              bestReps: pr.bestReps ?? 0,
              achievedAt: pr.achievedAt,
            }
          : null,
        sessionCount: stats?.count ?? 0,
        lastDate: stats ? (sessionDates.get(stats.lastSessionId) ?? null) : null,
      };
    })
    .sort((a, b) => b.sessionCount - a.sessionCount);
}

export async function getExerciseById(id: number) {
  const [ex] = await db.select().from(exercises).where(eq(exercises.id, id));
  return ex ?? null;
}
