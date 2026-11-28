const LABELS: Record<string, string> = {
  abs: "Abdominaux",
  core: "Gainage",
  back: "Dos",
  "upper back": "Haut du dos",
  "lower back": "Bas du dos",
  spine: "Colonne",
  thoracic: "Thoracique",
  biceps: "Biceps",
  triceps: "Triceps",
  chest: "Pectoraux",
  shoulders: "Épaules",
  glutes: "Fessiers",
  hamstrings: "Ischios",
  quads: "Quadriceps",
  calves: "Mollets",
  hips: "Hanches",
  "hip flexors": "Fléchisseurs de hanche",
};

export function muscleLabel(key: string) {
  return LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
}
