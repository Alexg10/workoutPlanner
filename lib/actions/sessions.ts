"use server";

import { db } from "@/db";
import {
  sessions,
  sessionExercises,
  sets,
  personalRecords,
  exercises,
} from "@/db/schema";
import { eq, desc, and, inArray, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { format } from "date-fns";
import { FEEDBACK_MAX_LENGTH } from "@/lib/feedback";
import { proposedLoad } from "@/lib/loads";

// ─── Types ────────────────────────────────────────────────────────────────────

export type SessionSet = {
  id: number;
  setNumber: number;
  plannedReps: number | null;
  plannedWeightKg: string | null;
  actualReps: number | null;
  actualWeightKg: string | null;
  isCompleted: boolean;
};

export type SessionExerciseItem = {
  id: number;
  position: number;
  isMobilityBlock: boolean;
  mobilityDone: boolean;
  notes: string | null;
  exercise: {
    id: number;
    name: string;
    type: "strength" | "mobility";
    muscleGroups: string[];
    instructions: string | null;
    youtubeUrl: string | null;
  };
  sets: SessionSet[];
};

export type FullSession = {
  id: number;
  date: string;
  status: "planned" | "in_progress" | "completed";
  aiGenerated: boolean;
  aiRationale: string | null;
  feelingCheck: "great" | "okay" | "tired" | null;
  durationSeconds: number | null;
  feedback: string | null;
  startedAt: Date | null;
  completedAt: Date | null;
  exercises: SessionExerciseItem[];
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function assembleSession(sessionId: number): Promise<FullSession | null> {
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId));
  if (!session) return null;

  const sessionExs = await db
    .select()
    .from(sessionExercises)
    .where(eq(sessionExercises.sessionId, sessionId))
    .orderBy(sessionExercises.position);

  if (sessionExs.length === 0) {
    return { ...session, exercises: [] } as FullSession;
  }

  const exerciseIds = sessionExs.map((se) => se.exerciseId);
  const exerciseRows = await db
    .select()
    .from(exercises)
    .where(inArray(exercises.id, exerciseIds));

  const seIds = sessionExs.map((se) => se.id);
  const setRows = await db
    .select()
    .from(sets)
    .where(inArray(sets.sessionExerciseId, seIds))
    .orderBy(sets.setNumber);

  const exerciseMap = new Map(exerciseRows.map((e) => [e.id, e]));
  const setsMap = new Map<number, SessionSet[]>();
  for (const set of setRows) {
    const list = setsMap.get(set.sessionExerciseId) ?? [];
    list.push(set as SessionSet);
    setsMap.set(set.sessionExerciseId, list);
  }

  const assembledExercises: SessionExerciseItem[] = sessionExs.map((se) => ({
    id: se.id,
    position: se.position,
    isMobilityBlock: se.isMobilityBlock,
    mobilityDone: se.mobilityDone,
    notes: se.notes,
    exercise: exerciseMap.get(se.exerciseId)! as SessionExerciseItem["exercise"],
    sets: setsMap.get(se.id) ?? [],
  }));

  return {
    id: session.id,
    date: session.date,
    status: session.status,
    aiGenerated: session.aiGenerated,
    aiRationale: session.aiRationale,
    feelingCheck: session.feelingCheck,
    durationSeconds: session.durationSeconds,
    feedback: session.feedback,
    startedAt: session.startedAt,
    completedAt: session.completedAt,
    exercises: assembledExercises,
  };
}

// ─── Public Actions ───────────────────────────────────────────────────────────

export async function getTodaySession() {
  const today = format(new Date(), "yyyy-MM-dd");
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.date, today))
    .limit(1);

  if (!session) return null;
  return assembleSession(session.id);
}

export async function getSession(id: number) {
  return assembleSession(id);
}

export type CreateSessionInput = {
  date: string;
  exercises: Array<{
    exerciseId: number;
    isMobilityBlock: boolean;
    sets: Array<{ plannedReps: number; plannedWeightKg: number }>;
  }>;
};

export async function createSession(data: CreateSessionInput) {
  const [session] = await db
    .insert(sessions)
    .values({ date: data.date })
    .returning();

  for (let i = 0; i < data.exercises.length; i++) {
    const ex = data.exercises[i];
    const [se] = await db
      .insert(sessionExercises)
      .values({
        sessionId: session.id,
        exerciseId: ex.exerciseId,
        position: i,
        isMobilityBlock: ex.isMobilityBlock,
      })
      .returning();

    if (ex.sets.length > 0) {
      await db.insert(sets).values(
        ex.sets.map((s, idx) => ({
          sessionExerciseId: se.id,
          setNumber: idx + 1,
          plannedReps: s.plannedReps,
          plannedWeightKg: s.plannedWeightKg.toString(),
        }))
      );
    }
  }

  return session;
}

export async function startSession(id: number) {
  await db
    .update(sessions)
    .set({ status: "in_progress", startedAt: new Date() })
    .where(eq(sessions.id, id));
  revalidatePath(`/session/${id}`);
}

export async function completeSet(
  setId: number,
  actualReps: number,
  actualWeightKg: number
) {
  await db
    .update(sets)
    .set({
      actualReps,
      actualWeightKg: actualWeightKg.toString(),
      isCompleted: true,
      completedAt: new Date(),
    })
    .where(eq(sets.id, setId));

  // PR check
  const [set] = await db
    .select({ sessionExerciseId: sets.sessionExerciseId })
    .from(sets)
    .where(eq(sets.id, setId));

  const [se] = await db
    .select({ exerciseId: sessionExercises.exerciseId })
    .from(sessionExercises)
    .where(eq(sessionExercises.id, set.sessionExerciseId));

  const [existing] = await db
    .select()
    .from(personalRecords)
    .where(eq(personalRecords.exerciseId, se.exerciseId));

  const existingBest = parseFloat(existing?.bestWeightKg ?? "0");
  const isPR = actualWeightKg > existingBest;

  if (isPR) {
    await db
      .insert(personalRecords)
      .values({
        exerciseId: se.exerciseId,
        bestWeightKg: actualWeightKg.toString(),
        bestReps: actualReps,
        achievedAt: format(new Date(), "yyyy-MM-dd"),
        setId,
      })
      .onConflictDoUpdate({
        target: personalRecords.exerciseId,
        set: {
          bestWeightKg: actualWeightKg.toString(),
          bestReps: actualReps,
          achievedAt: format(new Date(), "yyyy-MM-dd"),
          setId,
          updatedAt: new Date(),
        },
      });
  }

  return { isPR };
}

export async function markMobilityDone(sessionExerciseId: number) {
  await db
    .update(sessionExercises)
    .set({ mobilityDone: true })
    .where(eq(sessionExercises.id, sessionExerciseId));
}

export async function saveFeelingCheck(
  sessionId: number,
  feeling: "great" | "okay" | "tired"
) {
  await db
    .update(sessions)
    .set({ feelingCheck: feeling })
    .where(eq(sessions.id, sessionId));
}

export async function completeSession(sessionId: number, startedAt: Date) {
  const now = new Date();
  const durationSeconds = Math.round(
    (now.getTime() - startedAt.getTime()) / 1000
  );

  await db
    .update(sessions)
    .set({ status: "completed", completedAt: now, durationSeconds })
    .where(eq(sessions.id, sessionId));

  revalidatePath("/dashboard");
  revalidatePath("/history");
}

export async function saveSessionFeedback(sessionId: number, feedback: string) {
  const text = feedback.trim().slice(0, FEEDBACK_MAX_LENGTH);
  await db
    .update(sessions)
    .set({ feedback: text || null })
    .where(eq(sessions.id, sessionId));
  revalidatePath(`/session/${sessionId}/review`);
}

export async function getSessionHistory() {
  const rows = await db
    .select()
    .from(sessions)
    .where(eq(sessions.status, "completed"))
    .orderBy(desc(sessions.date));

  return rows;
}

export async function getLastExerciseData(exerciseId: number) {
  // Find the last completed session that had this exercise
  const lastSe = await db
    .select({ id: sessionExercises.id, sessionId: sessionExercises.sessionId })
    .from(sessionExercises)
    .where(eq(sessionExercises.exerciseId, exerciseId))
    .orderBy(desc(sessionExercises.sessionId))
    .limit(1);

  if (lastSe.length === 0) return null;

  // Check the session is completed
  const [session] = await db
    .select()
    .from(sessions)
    .where(
      and(eq(sessions.id, lastSe[0].sessionId), eq(sessions.status, "completed"))
    );

  if (!session) return null;

  const lastSets = await db
    .select()
    .from(sets)
    .where(eq(sets.sessionExerciseId, lastSe[0].id))
    .orderBy(sets.setNumber);

  return lastSets;
}

export async function addExerciseToSession(
  sessionId: number,
  exerciseName: string
): Promise<SessionExerciseItem | null> {
  // Find exercise by name (case-insensitive)
  const allExercises = await db
    .select()
    .from(exercises)
    .where(isNull(exercises.deletedAt));

  const match = allExercises.find(
    (e) => e.name.toLowerCase() === exerciseName.toLowerCase()
  );
  if (!match) return null;

  // Get current max position in session
  const existing = await db
    .select({ position: sessionExercises.position })
    .from(sessionExercises)
    .where(eq(sessionExercises.sessionId, sessionId))
    .orderBy(desc(sessionExercises.position))
    .limit(1);

  const nextPosition = existing.length > 0 ? existing[0].position + 1 : 0;

  // Get last session data for pre-fill
  const lastSets = await getLastExerciseData(match.id);

  const [se] = await db
    .insert(sessionExercises)
    .values({
      sessionId,
      exerciseId: match.id,
      position: nextPosition,
      isMobilityBlock: match.type === "mobility",
    })
    .returning();

  // Mobility has no load
  const load = (kg: string | null) =>
    match.type === "mobility" ? "0" : proposedLoad(match.name, parseFloat(kg ?? "0")).toString();

  const setsToInsert =
    lastSets && lastSets.length > 0
      ? lastSets.map((s, i) => ({
          sessionExerciseId: se.id,
          setNumber: i + 1,
          plannedReps: s.actualReps ?? s.plannedReps ?? 10,
          plannedWeightKg: load(s.actualWeightKg ?? s.plannedWeightKg),
        }))
      : [
          { sessionExerciseId: se.id, setNumber: 1, plannedReps: 10, plannedWeightKg: load(null) },
          { sessionExerciseId: se.id, setNumber: 2, plannedReps: 10, plannedWeightKg: load(null) },
          { sessionExerciseId: se.id, setNumber: 3, plannedReps: 10, plannedWeightKg: load(null) },
        ];

  const insertedSets = await db.insert(sets).values(setsToInsert).returning();

  return {
    id: se.id,
    position: se.position,
    isMobilityBlock: se.isMobilityBlock,
    mobilityDone: false,
    notes: null,
    exercise: {
      id: match.id,
      name: match.name,
      type: match.type,
      muscleGroups: match.muscleGroups,
      instructions: match.instructions,
      youtubeUrl: match.youtubeUrl,
    },
    sets: insertedSets as SessionSet[],
  };
}

export async function getExerciseSessionCount(exerciseId: number) {
  const rows = await db
    .select({ sessionId: sessionExercises.sessionId })
    .from(sessionExercises)
    .where(eq(sessionExercises.exerciseId, exerciseId));

  const sessionIds = [...new Set(rows.map((r) => r.sessionId))];
  if (sessionIds.length === 0) return 0;

  const completed = await db
    .select()
    .from(sessions)
    .where(
      and(
        inArray(sessions.id, sessionIds),
        eq(sessions.status, "completed")
      )
    );

  return completed.length;
}
