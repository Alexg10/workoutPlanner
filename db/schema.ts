import {
  pgTable,
  serial,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  date,
  pgEnum,
} from "drizzle-orm/pg-core";

// ─── Enums ────────────────────────────────────────────────────────────────────

export const exerciseTypeEnum = pgEnum("exercise_type", [
  "strength",
  "mobility",
]);

export const sessionStatusEnum = pgEnum("session_status", [
  "planned",
  "in_progress",
  "completed",
]);

export const feelingCheckEnum = pgEnum("feeling_check", [
  "great",
  "okay",
  "tired",
]);

// ─── User Profile ─────────────────────────────────────────────────────────────

export const userProfile = pgTable("user_profile", {
  id: serial("id").primaryKey(),
  weightKg: numeric("weight_kg", { precision: 5, scale: 2 }).notNull(),
  heightCm: numeric("height_cm", { precision: 5, scale: 1 }).notNull(),
  age: integer("age").notNull(),
  frequencyTarget: integer("frequency_target").notNull().default(4),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ─── Exercises ────────────────────────────────────────────────────────────────

export const exercises = pgTable("exercises", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: exerciseTypeEnum("type").notNull(),
  muscleGroups: text("muscle_groups").array().notNull().default([]),
  instructions: text("instructions"),
  youtubeUrl: text("youtube_url"),
  isSeeded: boolean("is_seeded").notNull().default(false),
  deletedAt: timestamp("deleted_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ─── Sessions ─────────────────────────────────────────────────────────────────

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  date: date("date").notNull(),
  status: sessionStatusEnum("status").notNull().default("planned"),
  aiGenerated: boolean("ai_generated").notNull().default(false),
  aiRationale: text("ai_rationale"),
  feelingCheck: feelingCheckEnum("feeling_check"),
  feedback: text("feedback"), // free-text debrief written after the session
  durationSeconds: integer("duration_seconds"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Session Exercises ────────────────────────────────────────────────────────

export const sessionExercises = pgTable("session_exercises", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id")
    .notNull()
    .references(() => sessions.id, { onDelete: "cascade" }),
  exerciseId: integer("exercise_id")
    .notNull()
    .references(() => exercises.id),
  position: integer("position").notNull(),
  isMobilityBlock: boolean("is_mobility_block").notNull().default(false),
  mobilityDone: boolean("mobility_done").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Sets ─────────────────────────────────────────────────────────────────────

export const sets = pgTable("sets", {
  id: serial("id").primaryKey(),
  sessionExerciseId: integer("session_exercise_id")
    .notNull()
    .references(() => sessionExercises.id, { onDelete: "cascade" }),
  setNumber: integer("set_number").notNull(),
  plannedReps: integer("planned_reps"),
  plannedWeightKg: numeric("planned_weight_kg", { precision: 6, scale: 2 }),
  actualReps: integer("actual_reps"),
  actualWeightKg: numeric("actual_weight_kg", { precision: 6, scale: 2 }),
  isCompleted: boolean("is_completed").notNull().default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Personal Records ─────────────────────────────────────────────────────────

export const personalRecords = pgTable("personal_records", {
  id: serial("id").primaryKey(),
  exerciseId: integer("exercise_id")
    .notNull()
    .unique()
    .references(() => exercises.id),
  bestWeightKg: numeric("best_weight_kg", { precision: 6, scale: 2 }),
  bestReps: integer("best_reps"),
  achievedAt: date("achieved_at").notNull(),
  setId: integer("set_id").references(() => sets.id),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
