"use server";

import { db } from "@/db";
import { exercises } from "@/db/schema";
import { isNull, eq, count } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { exerciseSeedData } from "@/db/seed";

export type Exercise = typeof exercises.$inferSelect;

export async function getExercises(type?: "strength" | "mobility") {
  const rows = await db
    .select()
    .from(exercises)
    .where(isNull(exercises.deletedAt))
    .orderBy(exercises.name);

  if (type) return rows.filter((e) => e.type === type);
  return rows;
}

export async function createExercise(data: {
  name: string;
  type: "strength" | "mobility";
  muscleGroups: string[];
  instructions?: string;
  youtubeUrl?: string;
}) {
  await db.insert(exercises).values(data);
  revalidatePath("/exercises");
}

export async function updateExercise(
  id: number,
  data: {
    name?: string;
    type?: "strength" | "mobility";
    muscleGroups?: string[];
    instructions?: string;
    youtubeUrl?: string;
  }
) {
  await db
    .update(exercises)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(exercises.id, id));
  revalidatePath("/exercises");
}

export async function deleteExercise(id: number) {
  await db
    .update(exercises)
    .set({ deletedAt: new Date() })
    .where(eq(exercises.id, id));
  revalidatePath("/exercises");
}

export async function seedExercisesIfEmpty() {
  const [{ value }] = await db.select({ value: count() }).from(exercises);
  if (value > 0) return;

  await db.insert(exercises).values(
    exerciseSeedData.map((e) => ({ ...e, isSeeded: true }))
  );
}
