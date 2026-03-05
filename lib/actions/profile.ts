"use server";

import { db } from "@/db";
import { userProfile } from "@/db/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export async function getProfile() {
  const rows = await db.select().from(userProfile).limit(1);
  return rows[0] ?? null;
}

export async function upsertProfile(_: unknown, formData: FormData) {
  const weightKg = formData.get("weightKg") as string;
  const heightCm = formData.get("heightCm") as string;
  const age = parseInt(formData.get("age") as string);

  const existing = await getProfile();

  if (existing) {
    await db
      .update(userProfile)
      .set({ weightKg, heightCm, age, updatedAt: new Date() })
      .where(eq(userProfile.id, existing.id));
  } else {
    await db.insert(userProfile).values({ weightKg, heightCm, age });
  }

  redirect("/dashboard");
}
