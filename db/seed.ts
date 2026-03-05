export const exerciseSeedData = [
  // ─── Strength ──────────────────────────────────────────────────────────────
  {
    name: "Squat",
    type: "strength" as const,
    muscleGroups: ["quads", "glutes", "hamstrings"],
    instructions:
      "Feet shoulder-width apart. Lower until thighs are parallel to floor. Keep chest up, knees tracking over toes. Drive through heels to stand.",
    youtubeUrl: null,
  },
  {
    name: "Deadlift",
    type: "strength" as const,
    muscleGroups: ["hamstrings", "glutes", "lower back"],
    instructions:
      "Hip-hinge to grip the bar, back flat, hips above knees. Drive through heels to stand tall. Lower with control.",
    youtubeUrl: null,
  },
  {
    name: "Bench Press",
    type: "strength" as const,
    muscleGroups: ["chest", "triceps", "shoulders"],
    instructions:
      "Lie flat, grip bar slightly wider than shoulders. Lower to chest, press up in a slight arc. Keep feet flat, arch natural.",
    youtubeUrl: null,
  },
  {
    name: "Overhead Press",
    type: "strength" as const,
    muscleGroups: ["shoulders", "triceps"],
    instructions:
      "Stand with bar at shoulder height. Press straight up, lock out overhead. Lower to collarbone with control.",
    youtubeUrl: null,
  },
  {
    name: "Barbell Row",
    type: "strength" as const,
    muscleGroups: ["back", "biceps"],
    instructions:
      "Hinge at hips, back flat, bar hanging at shin level. Pull to lower chest. Squeeze shoulder blades at the top.",
    youtubeUrl: null,
  },
  {
    name: "Pull-Up",
    type: "strength" as const,
    muscleGroups: ["back", "biceps"],
    instructions:
      "Hang with arms fully extended. Pull chin over bar by driving elbows down. Lower with control.",
    youtubeUrl: null,
  },
  {
    name: "Dip",
    type: "strength" as const,
    muscleGroups: ["chest", "triceps"],
    instructions:
      "Support on parallel bars, arms extended. Lower until elbows are at 90°. Press back up.",
    youtubeUrl: null,
  },
  {
    name: "Romanian Deadlift",
    type: "strength" as const,
    muscleGroups: ["hamstrings", "glutes"],
    instructions:
      "Stand tall, soft knee bend. Hinge at hips pushing them back while lowering bar along legs. Feel hamstring stretch, return to standing.",
    youtubeUrl: null,
  },
  {
    name: "Hip Thrust",
    type: "strength" as const,
    muscleGroups: ["glutes"],
    instructions:
      "Upper back on bench, bar across hips. Drive hips up until body is straight. Squeeze glutes at the top.",
    youtubeUrl: null,
  },
  {
    name: "Incline Bench Press",
    type: "strength" as const,
    muscleGroups: ["chest", "shoulders", "triceps"],
    instructions:
      "Set bench to 30–45°. Press bar from upper chest upward. Control the descent.",
    youtubeUrl: null,
  },
  {
    name: "Lat Pulldown",
    type: "strength" as const,
    muscleGroups: ["back", "biceps"],
    instructions:
      "Grip bar wide, lean back slightly. Pull bar to upper chest, drive elbows down and back.",
    youtubeUrl: null,
  },
  {
    name: "Seated Cable Row",
    type: "strength" as const,
    muscleGroups: ["back", "biceps"],
    instructions:
      "Sit tall, pull handle to lower sternum. Squeeze shoulder blades. Control the return.",
    youtubeUrl: null,
  },
  {
    name: "Tricep Pushdown",
    type: "strength" as const,
    muscleGroups: ["triceps"],
    instructions:
      "Grip bar or rope at chest height. Push down until arms fully extended. Keep elbows pinned to sides.",
    youtubeUrl: null,
  },
  {
    name: "Bicep Curl",
    type: "strength" as const,
    muscleGroups: ["biceps"],
    instructions:
      "Arms at sides, elbows fixed. Curl weight to shoulder level. Lower with control.",
    youtubeUrl: null,
  },
  {
    name: "Leg Press",
    type: "strength" as const,
    muscleGroups: ["quads", "glutes"],
    instructions:
      "Feet shoulder-width on platform. Lower until 90° knee bend. Press through heels to extend.",
    youtubeUrl: null,
  },
  {
    name: "Leg Curl",
    type: "strength" as const,
    muscleGroups: ["hamstrings"],
    instructions:
      "Lie face down. Curl weight toward glutes. Lower with control.",
    youtubeUrl: null,
  },
  {
    name: "Calf Raise",
    type: "strength" as const,
    muscleGroups: ["calves"],
    instructions:
      "Stand on edge of step. Rise onto toes fully, lower heel below step level. Controlled movement.",
    youtubeUrl: null,
  },
  {
    name: "Lateral Raise",
    type: "strength" as const,
    muscleGroups: ["shoulders"],
    instructions:
      "Arms at sides, slight bend in elbows. Raise arms to shoulder height. Lower slowly.",
    youtubeUrl: null,
  },
  {
    name: "Face Pull",
    type: "strength" as const,
    muscleGroups: ["shoulders", "upper back"],
    instructions:
      "Set cable at face height. Pull handles to ears, elbows flared out. Squeeze rear delts.",
    youtubeUrl: null,
  },
  {
    name: "Bulgarian Split Squat",
    type: "strength" as const,
    muscleGroups: ["quads", "glutes"],
    instructions:
      "Rear foot elevated on bench, front foot forward. Lower until front thigh is parallel. Drive through front heel.",
    youtubeUrl: null,
  },
  // ─── Mobility ──────────────────────────────────────────────────────────────
  {
    name: "Cat-Cow",
    type: "mobility" as const,
    muscleGroups: ["spine"],
    instructions:
      "On all fours. Inhale: drop belly, lift head (cow). Exhale: round spine, tuck chin (cat). Smooth and continuous.",
    youtubeUrl: null,
  },
  {
    name: "Child's Pose",
    type: "mobility" as const,
    muscleGroups: ["hips", "shoulders"],
    instructions:
      "Kneel, sit back on heels, arms extended forward. Hold and breathe deeply into the back.",
    youtubeUrl: null,
  },
  {
    name: "Hip Flexor Stretch",
    type: "mobility" as const,
    muscleGroups: ["hip flexors"],
    instructions:
      "Low lunge position. Tuck pelvis under, shift weight forward. Feel the stretch in front of rear thigh.",
    youtubeUrl: null,
  },
  {
    name: "Pigeon Pose",
    type: "mobility" as const,
    muscleGroups: ["hips", "glutes"],
    instructions:
      "From plank, bring one knee forward and across. Lower hip to floor. Square hips and hold.",
    youtubeUrl: null,
  },
  {
    name: "Thoracic Rotation",
    type: "mobility" as const,
    muscleGroups: ["upper back"],
    instructions:
      "On all fours. Place one hand behind head. Rotate elbow toward ceiling, follow with eyes.",
    youtubeUrl: null,
  },
  {
    name: "World's Greatest Stretch",
    type: "mobility" as const,
    muscleGroups: ["hips", "thoracic", "hamstrings"],
    instructions:
      "Low lunge, front foot flat. Place same-side hand on ground, other arm rotates up toward ceiling.",
    youtubeUrl: null,
  },
  {
    name: "90/90 Hip Stretch",
    type: "mobility" as const,
    muscleGroups: ["hips"],
    instructions:
      "Sit with both legs at 90° in front and to the side. Sit tall on both sit bones. Switch sides.",
    youtubeUrl: null,
  },
  {
    name: "Couch Stretch",
    type: "mobility" as const,
    muscleGroups: ["quads", "hip flexors"],
    instructions:
      "Back foot elevated on couch/wall, front foot forward. Tuck pelvis, lean upright to feel quad stretch.",
    youtubeUrl: null,
  },
  {
    name: "Thread the Needle",
    type: "mobility" as const,
    muscleGroups: ["thoracic", "shoulders"],
    instructions:
      "On all fours. Slide one arm under body as far as possible, rest shoulder on ground.",
    youtubeUrl: null,
  },
  {
    name: "Downward Dog",
    type: "mobility" as const,
    muscleGroups: ["hamstrings", "calves", "shoulders"],
    instructions:
      "From plank, push hips up and back. Pedal heels alternately. Press chest toward thighs.",
    youtubeUrl: null,
  },
];
