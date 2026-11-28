"use server";

import { db } from "@/db";
import {
  sessions,
  sessionExercises,
  sets,
  exercises,
  userProfile,
} from "@/db/schema";
import { eq, desc, and, gte, isNull, count } from "drizzle-orm";
import { format, subDays } from "date-fns";
import { createSession } from "./sessions";
import { revalidatePath } from "next/cache";
import { generateJSON, LLMError } from "@/lib/llm";

// ─── Prerequisites ────────────────────────────────────────────────────────────

export async function checkAIPrerequisites() {
  const [{ value: completedCount }] = await db
    .select({ value: count() })
    .from(sessions)
    .where(eq(sessions.status, "completed"));

  const REQUIRED = 4;
  return {
    ready: completedCount >= REQUIRED,
    sessionsCompleted: completedCount,
    sessionsNeeded: Math.max(0, REQUIRED - completedCount),
  };
}

// ─── Context gathering ────────────────────────────────────────────────────────

async function gatherContext() {
  const cutoff14d = format(subDays(new Date(), 14), "yyyy-MM-dd");
  const cutoff48h = format(subDays(new Date(), 2), "yyyy-MM-dd");

  // Profile
  const [profile] = await db.select().from(userProfile).limit(1);

  // Recent completed sessions
  const recentSessions = await db
    .select({ id: sessions.id, date: sessions.date })
    .from(sessions)
    .where(and(eq(sessions.status, "completed"), gte(sessions.date, cutoff14d)))
    .orderBy(desc(sessions.date));

  // Exercises per session (for muscle group tracking)
  const recentHistory: { date: string; muscles: string[]; names: string[] }[] = [];

  for (const session of recentSessions) {
    const ses = await db
      .select({ exerciseId: sessionExercises.exerciseId })
      .from(sessionExercises)
      .where(eq(sessionExercises.sessionId, session.id));

    const exIds = ses.map((s) => s.exerciseId);
    if (exIds.length === 0) continue;

    const exRows = await db
      .select({ name: exercises.name, muscleGroups: exercises.muscleGroups })
      .from(exercises)
      .where(eq(exercises.id, exIds[0])); // simplified — full inArray below

    // Use all ids
    const allExRows = await Promise.all(
      exIds.map((id) =>
        db
          .select({ name: exercises.name, muscleGroups: exercises.muscleGroups })
          .from(exercises)
          .where(eq(exercises.id, id))
          .limit(1)
      )
    );

    const exData = allExRows.flatMap((r) => r);
    recentHistory.push({
      date: session.date,
      muscles: [...new Set(exData.flatMap((e) => e.muscleGroups))],
      names: exData.map((e) => e.name),
    });
  }

  // All available exercises
  const allExercises = await db
    .select()
    .from(exercises)
    .where(isNull(exercises.deletedAt))
    .orderBy(exercises.name);

  // Last weight/reps per exercise (single query)
  const allSets = await db
    .select({
      exerciseId: sessionExercises.exerciseId,
      actualWeightKg: sets.actualWeightKg,
      actualReps: sets.actualReps,
      date: sessions.date,
    })
    .from(sets)
    .innerJoin(sessionExercises, eq(sets.sessionExerciseId, sessionExercises.id))
    .innerJoin(sessions, eq(sessionExercises.sessionId, sessions.id))
    .where(and(eq(sessions.status, "completed"), eq(sets.isCompleted, true)))
    .orderBy(desc(sessions.date));

  const lastWeightMap = new Map<number, { weightKg: number; reps: number }>();
  for (const s of allSets) {
    if (!lastWeightMap.has(s.exerciseId)) {
      lastWeightMap.set(s.exerciseId, {
        weightKg: parseFloat(s.actualWeightKg ?? "0"),
        reps: s.actualReps ?? 0,
      });
    }
  }

  // Muscles trained in last 48h (to avoid)
  const recent48h = recentHistory
    .filter((s) => s.date >= cutoff48h)
    .flatMap((s) => s.muscles);
  const recentMuscles48h = [...new Set(recent48h)];

  return {
    profile,
    recentHistory,
    allExercises,
    lastWeightMap,
    recentMuscles48h,
  };
}

// ─── Shared prompt builder ────────────────────────────────────────────────────

async function buildSessionPlan(context: Awaited<ReturnType<typeof gatherContext>>) {
  const { profile, recentHistory, allExercises, lastWeightMap, recentMuscles48h } = context;

  const historyText =
    recentHistory.length > 0
      ? recentHistory
          .map(
            (s) =>
              `${s.date}: ${s.names.join(", ")} — muscles: ${s.muscles.join(", ")}`
          )
          .join("\n")
      : "No recent sessions";

  const exerciseList = allExercises
    .map((e) => {
      const last = lastWeightMap.get(e.id);
      const lastStr = last
        ? `last: ${last.weightKg}kg × ${last.reps} reps`
        : "no history";
      return `- "${e.name}" (${e.type}, muscles: ${e.muscleGroups.join(", ")}, ${lastStr})`;
    })
    .join("\n");

  const today = format(new Date(), "yyyy-MM-dd");
  const prompt = `You are a personal strength and mobility coach. Generate a workout session for today (${today}).

USER PROFILE:
- Age: ${profile?.age ?? "unknown"}
- Weight: ${profile?.weightKg ?? "unknown"}kg
- Weekly target: ${profile?.frequencyTarget ?? 4} sessions/week

RECENT HISTORY (last 14 days):
${historyText}

MUSCLES TRAINED IN LAST 48H (avoid these): ${recentMuscles48h.join(", ") || "none"}

AVAILABLE EXERCISES:
${exerciseList}

RULES:
1. Select 3-5 strength exercises + exactly 1 mobility block
2. Avoid muscle groups in the "last 48h" list above
3. Suggested weight = last logged weight + 2.5kg for compounds (squat, deadlift, bench, press, row), +1.25kg for isolation, +0 for mobility
4. If no history, use a conservative starting weight
5. Compounds: 3-5 sets of 4-6 reps. Hypertrophy: 3-4 sets of 8-12 reps. Isolation: 2-3 sets of 12-15 reps
6. Mobility block: isMobilityBlock=true, sets=1, reps=1, weightKg=0
7. Exercise names must match EXACTLY from the list above

Also give a rationale: one concise sentence explaining why this session was chosen.`;

  const parsed = await generateJSON<{
    rationale: string;
    exercises: Array<{
      exerciseName: string;
      sets: number;
      reps: number;
      weightKg: number;
      isMobilityBlock: boolean;
    }>;
  }>({
    prompt,
    schemaName: "workout_session",
    schema: {
      type: "object",
      additionalProperties: false,
      required: ["rationale", "exercises"],
      properties: {
        rationale: { type: "string" },
        exercises: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["exerciseName", "sets", "reps", "weightKg", "isMobilityBlock"],
            properties: {
              exerciseName: { type: "string", enum: allExercises.map((e) => e.name) },
              sets: { type: "integer" },
              reps: { type: "integer" },
              weightKg: { type: "number" },
              isMobilityBlock: { type: "boolean" },
            },
          },
        },
      },
    },
  });

  const exerciseMap = new Map(allExercises.map((e) => [e.name.toLowerCase(), e]));

  const matched = parsed.exercises
    .map((e) => {
      const ex = exerciseMap.get(e.exerciseName.toLowerCase());
      if (!ex) return null;
      return {
        exercise: ex,
        isMobilityBlock: e.isMobilityBlock,
        // The schema does not bound numbers, so clamp the set count
        sets: Array.from({ length: Math.min(Math.max(e.sets, 1), 10) }, () => ({
          plannedReps: e.reps,
          plannedWeightKg: e.weightKg,
        })),
      };
    })
    .filter((e): e is NonNullable<typeof e> => e !== null);

  return { rationale: parsed.rationale, exercises: matched };
}

// ─── Suggest plan (without creating session) ──────────────────────────────────

export type SuggestedExercise = {
  exercise: {
    id: number;
    name: string;
    type: "strength" | "mobility";
    muscleGroups: string[];
    instructions: string | null;
    youtubeUrl: string | null;
  };
  isMobilityBlock: boolean;
  sets: Array<{ plannedReps: number; plannedWeightKg: number }>;
};

export async function suggestSessionPlan(): Promise<
  | { status: "success"; rationale: string; exercises: SuggestedExercise[] }
  | { status: "error"; message: string }
> {
  try {
    const context = await gatherContext();
    const plan = await buildSessionPlan(context);
    return { status: "success", rationale: plan.rationale, exercises: plan.exercises };
  } catch (err) {
    console.error("AI plan suggestion failed:", err);
    const reason = err instanceof LLMError ? err.message : "Could not generate a plan.";
    return { status: "error", message: `${reason} Build it manually.` };
  }
}

// ─── Session generation ────────────────────────────────────────────────────────

export async function generateDailySession(): Promise<
  | { status: "success"; sessionId: number; rationale: string }
  | { status: "error"; message: string }
> {
  const today = format(new Date(), "yyyy-MM-dd");

  // Don't regenerate if session already exists today
  const [existing] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.date, today))
    .limit(1);

  if (existing) {
    return { status: "error", message: "A session already exists for today." };
  }

  try {
    const context = await gatherContext();
    const plan = await buildSessionPlan(context);

    if (plan.exercises.length === 0) {
      return { status: "error", message: "AI returned no matching exercises." };
    }

    const session = await createSession({
      date: today,
      exercises: plan.exercises.map((e) => ({
        exerciseId: e.exercise.id,
        isMobilityBlock: e.isMobilityBlock,
        sets: e.sets,
      })),
    });

    await db
      .update(sessions)
      .set({ aiGenerated: true, aiRationale: plan.rationale })
      .where(eq(sessions.id, session.id));

    revalidatePath("/dashboard");
    return { status: "success", sessionId: session.id, rationale: plan.rationale };
  } catch (err) {
    console.error("AI session generation failed:", err);
    const message =
      err instanceof LLMError
        ? err.message
        : "Could not generate session. Try again or build one manually.";
    return { status: "error", message };
  }
}

// ─── Feeling check adaptation ─────────────────────────────────────────────────

export async function getAIBonusExercise(
  sessionId: number,
  currentExerciseIds: number[]
): Promise<{ exerciseName: string; reason: string } | null> {
  try {
    const allExercises = await db
      .select({ id: exercises.id, name: exercises.name, muscleGroups: exercises.muscleGroups, type: exercises.type })
      .from(exercises)
      .where(isNull(exercises.deletedAt));

    const candidates = allExercises.filter(
      (e) => !currentExerciseIds.includes(e.id) && e.type === "strength"
    );
    if (candidates.length === 0) return null;

    const available = candidates
      .map((e) => `"${e.name}" (${e.muscleGroups.join(", ")})`)
      .join(", ");

    return await generateJSON<{ exerciseName: string; reason: string }>({
      prompt: `A user is feeling great mid-workout. Suggest ONE bonus exercise from this list to add: ${available}. Give the reason in one short sentence.`,
      schemaName: "bonus_exercise",
      schema: {
        type: "object",
        additionalProperties: false,
        required: ["exerciseName", "reason"],
        properties: {
          exerciseName: { type: "string", enum: candidates.map((e) => e.name) },
          reason: { type: "string" },
        },
      },
    });
  } catch {
    return null;
  }
}
