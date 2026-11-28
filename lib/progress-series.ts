// Shapes logged sets into one series per exercise.

export type ProgressPoint = {
  sessionId: number;
  date: string;
  /** Heaviest set of the session, with its reps */
  bestWeightKg: number;
  bestReps: number;
  totalReps: number;
  totalVolume: number;
};

export type Metric = "bestWeightKg" | "totalReps" | "totalVolume";

export const METRICS: Record<Metric, { label: string; unit: string }> = {
  bestWeightKg: { label: "Charge max", unit: "kg" },
  totalVolume: { label: "Volume", unit: "kg" },
  totalReps: { label: "Répétitions", unit: "reps" },
};

type Row = {
  exerciseId: number;
  name: string;
  type: "strength" | "mobility";
  muscleGroups: string[];
  sessionId: number;
  date: string;
  reps: number | null;
  weightKg: string | null;
};

/** Rows must be ordered from the oldest session to the newest. */
export function buildProgress(rows: Row[]) {
  const byExercise = new Map<number, { row: Row; points: Map<number, ProgressPoint> }>();

  for (const row of rows) {
    const entry = byExercise.get(row.exerciseId) ?? { row, points: new Map() };
    byExercise.set(row.exerciseId, entry);

    const weight = parseFloat(row.weightKg ?? "0") || 0;
    const reps = row.reps ?? 0;
    const point = entry.points.get(row.sessionId) ?? {
      sessionId: row.sessionId,
      date: row.date,
      bestWeightKg: 0,
      bestReps: 0,
      totalReps: 0,
      totalVolume: 0,
    };
    if (weight > point.bestWeightKg || (weight === point.bestWeightKg && reps > point.bestReps)) {
      point.bestWeightKg = weight;
      point.bestReps = reps;
    }
    point.totalReps += reps;
    point.totalVolume = Math.round((point.totalVolume + weight * reps) * 100) / 100;
    entry.points.set(row.sessionId, point);
  }

  return [...byExercise.values()].map(({ row, points }) => ({
    id: row.exerciseId,
    name: row.name,
    type: row.type,
    muscleGroups: row.muscleGroups,
    points: [...points.values()],
  }));
}

/** Load is meaningless for an exercise only ever done at body weight. */
export function availableMetrics(points: ProgressPoint[]): Metric[] {
  return points.some((p) => p.bestWeightKg > 0)
    ? ["bestWeightKg", "totalVolume", "totalReps"]
    : ["totalReps"];
}

export function formatValue(value: number, metric: Metric) {
  return `${value.toLocaleString("fr-FR")} ${METRICS[metric].unit}`;
}

/** Change between the first and the latest session, e.g. "+2,5 kg". */
export function formatChange(points: ProgressPoint[], metric: Metric) {
  if (points.length < 2) return null;
  const change = Math.round((points[points.length - 1][metric] - points[0][metric]) * 100) / 100;
  if (change === 0) return "stable";
  return `${change > 0 ? "+" : ""}${formatValue(change, metric)}`;
}
