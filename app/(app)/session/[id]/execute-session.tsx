"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  completeSet,
  markMobilityDone,
  saveFeelingCheck,
  completeSession,
  startSession,
  addExerciseToSession,
  type FullSession,
  type SessionExerciseItem,
} from "@/lib/actions/sessions";
import { getAIBonusExercise } from "@/lib/actions/ai";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ChevronLeft,
  ChevronRight,
  Trophy,
  ExternalLink,
  CheckCircle2,
  Timer,
} from "lucide-react";

const REST_SECONDS = 90;
const MICRO_MOBILITY = [
  "Neck rolls × 10",
  "Wrist circles × 10",
  "Hip flexor stretch × 20s",
  "Shoulder rolls × 10",
  "Ankle circles × 10",
  "Cat-cow × 5",
  "Thoracic rotation × 5 each side",
];

type SetState = {
  reps: string;
  weightKg: string;
  isCompleted: boolean;
  isPR: boolean;
};

type ExerciseState = {
  [setId: number]: SetState;
};

function initSetStates(exercises: SessionExerciseItem[]): ExerciseState {
  const state: ExerciseState = {};
  for (const ex of exercises) {
    for (const s of ex.sets) {
      state[s.id] = {
        reps: (s.actualReps ?? s.plannedReps ?? "").toString(),
        weightKg: (
          parseFloat(s.actualWeightKg ?? s.plannedWeightKg ?? "0") || ""
        ).toString(),
        isCompleted: s.isCompleted,
        isPR: false,
      };
    }
  }
  return state;
}

function getInitialExerciseIdx(exercises: SessionExerciseItem[]): number {
  for (let i = 0; i < exercises.length; i++) {
    const ex = exercises[i];
    if (ex.isMobilityBlock) {
      if (!ex.mobilityDone) return i;
    } else {
      const hasIncomplete = ex.sets.some((s) => !s.isCompleted);
      if (hasIncomplete) return i;
    }
  }
  return exercises.length - 1;
}

export function ExecuteSession({ session }: { session: FullSession }) {
  const router = useRouter();
  const [started, setStarted] = useState(session.status !== "planned");
  const [startedAt] = useState(session.startedAt ?? new Date());
  const [currentIdx, setCurrentIdx] = useState(() =>
    getInitialExerciseIdx(session.exercises)
  );
  const [setStates, setSetStates] = useState(() =>
    initSetStates(session.exercises)
  );
  const [mobilityDone, setMobilityDone] = useState<Set<number>>(
    () =>
      new Set(
        session.exercises
          .filter((e) => e.mobilityDone)
          .map((e) => e.id)
      )
  );
  const [restTimer, setRestTimer] = useState<{
    isActive: boolean;
    secondsLeft: number;
    microIdx: number;
  } | null>(null);
  const [feelingCheckOpen, setFeelingCheckOpen] = useState(false);
  const [feelingCheckDone, setFeelingCheckDone] = useState(
    !!session.feelingCheck
  );
  const [bonusSuggestion, setBonusSuggestion] = useState<{
    exerciseName: string;
    reason: string;
  } | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [addingBonus, setAddingBonus] = useState(false);
  const [instructionsExpanded, setInstructionsExpanded] = useState<Set<number>>(new Set());
  const [exercises, setExercises] = useState(session.exercises);
  const microIdxRef = useRef(0);
  const current = exercises[currentIdx];
  const completedCount = exercises.filter((ex) => {
    if (ex.isMobilityBlock) return mobilityDone.has(ex.id);
    return ex.sets.every((s) => setStates[s.id]?.isCompleted);
  }).length;
  const progress = Math.round((completedCount / exercises.length) * 100);

  // Start session on first interaction
  async function ensureStarted() {
    if (!started) {
      await startSession(session.id);
      setStarted(true);
    }
  }

  // Rest timer countdown
  useEffect(() => {
    if (!restTimer?.isActive) return;
    const interval = setInterval(() => {
      setRestTimer((prev) => {
        if (!prev || prev.secondsLeft <= 1) {
          clearInterval(interval);
          return null;
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [restTimer?.isActive]);

  // Feeling check at midpoint
  useEffect(() => {
    if (feelingCheckDone) return;
    if (completedCount >= Math.floor(exercises.length / 2) && exercises.length > 1) {
      setFeelingCheckOpen(true);
    }
  }, [completedCount, exercises.length, feelingCheckDone]);

  function startRest() {
    microIdxRef.current = (microIdxRef.current + 1) % MICRO_MOBILITY.length;
    setRestTimer({
      isActive: true,
      secondsLeft: REST_SECONDS,
      microIdx: microIdxRef.current,
    });
  }

  async function handleCompleteSet(seId: number, setId: number) {
    await ensureStarted();
    const s = setStates[setId];
    const reps = parseInt(s.reps) || 0;
    const weight = parseFloat(s.weightKg) || 0;
    if (reps === 0) return;

    const { isPR } = await completeSet(setId, reps, weight);
    setSetStates((prev) => ({
      ...prev,
      [setId]: { ...prev[setId], isCompleted: true, isPR },
    }));
    startRest();
  }

  async function handleMobilityDone(seId: number) {
    await ensureStarted();
    await markMobilityDone(seId);
    setMobilityDone((prev) => new Set([...prev, seId]));
  }

  async function handleFeelingCheck(feeling: "great" | "okay" | "tired") {
    await saveFeelingCheck(session.id, feeling);
    setFeelingCheckDone(true);
    setFeelingCheckOpen(false);

    if (feeling === "great") {
      const currentIds = exercises.map((e) => e.exercise.id);
      const bonus = await getAIBonusExercise(session.id, currentIds);
      if (bonus) setBonusSuggestion(bonus);
    }
  }

  async function handleAddBonus(exerciseName: string) {
    setAddingBonus(true);
    const newEx = await addExerciseToSession(session.id, exerciseName);
    if (newEx) {
      setExercises((prev) => [...prev, newEx]);
      setSetStates((prev) => ({
        ...prev,
        ...Object.fromEntries(
          newEx.sets.map((s) => [
            s.id,
            {
              reps: (s.plannedReps ?? 10).toString(),
              weightKg: (parseFloat(s.plannedWeightKg ?? "0") || "").toString(),
              isCompleted: false,
              isPR: false,
            },
          ])
        ),
      }));
      setCurrentIdx(exercises.length); // navigate to the new exercise
    }
    setBonusSuggestion(null);
    setAddingBonus(false);
  }

  async function handleFinish() {
    setFinishing(true);
    await completeSession(session.id, startedAt);
    router.push(`/session/${session.id}/review`);
  }

  function isExerciseDone(ex: SessionExerciseItem) {
    if (ex.isMobilityBlock) return mobilityDone.has(ex.id);
    return ex.sets.every((s) => setStates[s.id]?.isCompleted);
  }

  function getSetColor(setId: number, plannedReps: number | null, plannedWeightKg: string | null) {
    const s = setStates[setId];
    if (!s.isCompleted) return "";
    const actual = (parseInt(s.reps) || 0) * (parseFloat(s.weightKg) || 0);
    const planned = (plannedReps ?? 0) * parseFloat(plannedWeightKg ?? "0");
    if (planned === 0) return "border-l-4 border-l-muted";
    if (actual > planned) return "border-l-4 border-l-green-500";
    if (actual < planned) return "border-l-4 border-l-red-400";
    return "border-l-4 border-l-muted";
  }

  if (!current) return null;

  const isCurrentDone = isExerciseDone(current);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <div className="sticky top-0 bg-background border-b z-10 px-4 py-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">
            {currentIdx + 1} / {exercises.length}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleFinish}
            disabled={finishing}
          >
            {finishing ? "Saving..." : "Finish"}
          </Button>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      {/* Exercise list tabs (scroll) */}
      <div className="flex gap-1.5 px-4 py-2 overflow-x-auto border-b">
        {exercises.map((ex, i) => (
          <button
            key={ex.id}
            onClick={() => setCurrentIdx(i)}
            className={`shrink-0 text-xs px-2.5 py-1 rounded-full border transition-colors ${
              i === currentIdx
                ? "bg-primary text-primary-foreground border-primary"
                : isExerciseDone(ex)
                ? "bg-muted text-muted-foreground border-transparent line-through"
                : "border-border text-muted-foreground"
            }`}
          >
            {ex.exercise.name}
          </button>
        ))}
      </div>

      {/* Rest timer overlay */}
      {restTimer && (
        <div className="bg-primary/5 border-b px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Timer className="size-4 text-primary" />
            <span className="text-sm font-medium tabular-nums">
              {restTimer.secondsLeft}s
            </span>
            <span className="text-xs text-muted-foreground">
              — {MICRO_MOBILITY[restTimer.microIdx]}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-7"
            onClick={() => setRestTimer(null)}
          >
            Skip
          </Button>
        </div>
      )}

      {/* Current exercise */}
      <div className="flex-1 p-4 space-y-4">
        {/* Exercise header */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xl font-semibold">{current.exercise.name}</h2>
            {isCurrentDone && (
              <CheckCircle2 className="size-5 text-green-500" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={current.isMobilityBlock ? "secondary" : "outline"} className="text-xs">
              {current.isMobilityBlock ? "mobility" : "strength"}
            </Badge>
            {current.exercise.muscleGroups.slice(0, 2).map((m) => (
              <span key={m} className="text-xs text-muted-foreground">{m}</span>
            ))}
          </div>
        </div>

        {/* Instructions */}
        {current.exercise.instructions && (
          <div className="bg-muted/50 rounded-lg p-3">
            <button
              className="text-xs text-muted-foreground w-full text-left"
              onClick={() => {
                setInstructionsExpanded((prev) => {
                  const next = new Set(prev);
                  if (next.has(current.exercise.id)) next.delete(current.exercise.id);
                  else next.add(current.exercise.id);
                  return next;
                });
              }}
            >
              <span className="font-medium text-foreground">How to perform</span>
              <span className="ml-1 text-muted-foreground">
                {instructionsExpanded.has(current.exercise.id) ? "▲" : "▼"}
              </span>
            </button>
            {instructionsExpanded.has(current.exercise.id) && (
              <div className="mt-1.5 space-y-2">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {current.exercise.instructions}
                </p>
                <a
                  href={
                    current.exercise.youtubeUrl ??
                    `https://www.youtube.com/results?search_query=${encodeURIComponent(current.exercise.name + " exercise")}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
                >
                  <ExternalLink className="size-3" />
                  Watch on YouTube
                </a>
              </div>
            )}
          </div>
        )}

        {/* Mobility block */}
        {current.isMobilityBlock ? (
          <div className="space-y-3">
            <a
              href={
                current.exercise.youtubeUrl ??
                `https://www.youtube.com/results?search_query=${encodeURIComponent(current.exercise.name)}`
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" className="w-full gap-2">
                <ExternalLink className="size-4" />
                {current.exercise.youtubeUrl ? "Open on YouTube" : `Search "${current.exercise.name}" on YouTube`}
              </Button>
            </a>
            <Button
              className="w-full"
              variant={mobilityDone.has(current.id) ? "secondary" : "default"}
              onClick={() => handleMobilityDone(current.id)}
              disabled={mobilityDone.has(current.id)}
            >
              {mobilityDone.has(current.id) ? (
                <>
                  <CheckCircle2 className="size-4 mr-2" /> Done
                </>
              ) : (
                "Mark as done"
              )}
            </Button>
          </div>
        ) : (
          /* Sets */
          <div className="space-y-2">
            <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-2 text-xs text-muted-foreground px-1">
              <span className="w-6 text-center">#</span>
              <span>Reps</span>
              <span>Weight (kg)</span>
              <span className="w-16 text-center">Last</span>
            </div>
            {current.sets.map((s, i) => {
              const state = setStates[s.id];
              if (!state) return null;
              const colorClass = getSetColor(s.id, s.plannedReps, s.plannedWeightKg);
              const lastReps = s.plannedReps;
              const lastWeight = s.plannedWeightKg ? parseFloat(s.plannedWeightKg) : null;

              return (
                <div
                  key={s.id}
                  className={`grid grid-cols-[auto_1fr_1fr_auto] gap-2 items-center bg-card border rounded-lg p-2 ${colorClass} ${
                    state.isCompleted ? "opacity-70" : ""
                  }`}
                >
                  <span className="w-6 text-center text-sm font-medium text-muted-foreground">
                    {i + 1}
                  </span>
                  <Input
                    type="number"
                    value={state.reps}
                    min={1}
                    className="h-9 text-sm"
                    disabled={state.isCompleted}
                    onChange={(e) =>
                      setSetStates((prev) => ({
                        ...prev,
                        [s.id]: { ...prev[s.id], reps: e.target.value },
                      }))
                    }
                  />
                  <Input
                    type="number"
                    value={state.weightKg}
                    min={0}
                    step={0.5}
                    className="h-9 text-sm"
                    disabled={state.isCompleted}
                    onChange={(e) =>
                      setSetStates((prev) => ({
                        ...prev,
                        [s.id]: { ...prev[s.id], weightKg: e.target.value },
                      }))
                    }
                  />
                  <div className="w-16 flex flex-col items-center">
                    {state.isCompleted ? (
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="size-4 text-green-500" />
                        {state.isPR && (
                          <Trophy className="size-3.5 text-yellow-500" />
                        )}
                      </div>
                    ) : (
                      <div className="text-center">
                        {lastReps && (
                          <p className="text-[10px] text-muted-foreground leading-none">
                            {lastReps}×{lastWeight ?? 0}
                          </p>
                        )}
                        <Button
                          size="sm"
                          className="h-7 text-xs mt-0.5 px-2"
                          onClick={() => handleCompleteSet(current.id, s.id)}
                        >
                          Done
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="sticky bottom-16 bg-background border-t px-4 py-3 flex gap-2">
        <Button
          variant="outline"
          className="flex-1"
          disabled={currentIdx === 0}
          onClick={() => setCurrentIdx((i) => i - 1)}
        >
          <ChevronLeft className="size-4 mr-1" /> Previous
        </Button>
        <Button
          className="flex-1"
          disabled={currentIdx === exercises.length - 1}
          onClick={() => setCurrentIdx((i) => i + 1)}
        >
          Next <ChevronRight className="size-4 ml-1" />
        </Button>
      </div>

      {/* Bonus exercise suggestion */}
      {bonusSuggestion && (
        <div className="fixed bottom-32 left-4 right-4 max-w-lg mx-auto bg-primary text-primary-foreground rounded-xl p-4 shadow-lg">
          <div className="flex items-start justify-between gap-3">
            <button
              className="flex-1 text-left"
              onClick={() => handleAddBonus(bonusSuggestion.exerciseName)}
              disabled={addingBonus}
            >
              <p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">
                💪 Bonus — tap to add
              </p>
              <p className="font-semibold">
                {addingBonus ? "Adding..." : bonusSuggestion.exerciseName}
              </p>
              <p className="text-xs opacity-80 mt-0.5">{bonusSuggestion.reason}</p>
            </button>
            <button
              className="opacity-60 hover:opacity-100 text-lg leading-none mt-0.5 shrink-0"
              onClick={() => setBonusSuggestion(null)}
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Feeling check dialog */}
      <Dialog
        open={feelingCheckOpen}
        onOpenChange={(open) => {
          if (!open) {
            setFeelingCheckDone(true);
            setFeelingCheckOpen(false);
          }
        }}
      >
        <DialogContent className="max-w-xs text-center">
          <DialogHeader>
            <DialogTitle>How are you feeling?</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-2 pt-2">
            <Button onClick={() => handleFeelingCheck("great")} variant="outline" className="justify-start gap-3 h-12">
              <span className="text-xl">💪</span> Feeling great
            </Button>
            <Button onClick={() => handleFeelingCheck("okay")} variant="outline" className="justify-start gap-3 h-12">
              <span className="text-xl">👍</span> Feeling okay
            </Button>
            <Button onClick={() => handleFeelingCheck("tired")} variant="outline" className="justify-start gap-3 h-12">
              <span className="text-xl">😮‍💨</span> Feeling tired
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
