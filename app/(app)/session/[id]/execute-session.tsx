"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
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
import { BodyFigure, bestRegion, bestSide } from "@/components/body-map";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { muscleLabel } from "@/lib/muscles";
import { videoUrl } from "@/components/video-link";
import { BETWEEN_EXERCISES_SECONDS, restAfterSet } from "@/lib/duration";
import { RestQuiz } from "@/components/rest-quiz";
import { useLearnQueue } from "@/lib/learn-queue";
import { isBodyweight, proposedLoad } from "@/lib/loads";
import { cn } from "@/lib/utils";
import {
  X,
  Check,
  Minus,
  Plus,
  Trophy,
  ExternalLink,
  Info,
  ArrowRight,
  Flame,
  ThumbsUp,
  BatteryLow,
  Sparkles,
  Loader2,
} from "lucide-react";

const WEIGHT_STEP = 2.5;
const MICRO_MOBILITY = [
  "Rotations du cou × 10",
  "Cercles des poignets × 10",
  "Étirement des fléchisseurs de hanche × 20 s",
  "Rotations des épaules × 10",
  "Cercles des chevilles × 10",
  "Chat-vache × 5",
  "Rotation thoracique × 5 par côté",
];

const FEELINGS = [
  { value: "great", label: "En pleine forme", icon: Flame, color: "bg-tangerine" },
  { value: "okay", label: "Ça va", icon: ThumbsUp, color: "bg-lemon" },
  { value: "tired", label: "Fatigué", icon: BatteryLow, color: "bg-lilac" },
] as const;

const DEFAULT_ACTIONS = {
  completeSet,
  markMobilityDone,
  saveFeelingCheck,
  completeSession,
  startSession,
  addExerciseToSession,
  getAIBonusExercise,
};

export type SessionActions = typeof DEFAULT_ACTIONS;

type SetState = {
  reps: string;
  weightKg: string;
  isCompleted: boolean;
  isPR: boolean;
};

type SetStates = Record<number, SetState>;

type Rest = {
  endsAt: number;
  total: number;
  secondsLeft: number;
  microIdx: number;
  betweenExercises: boolean;
  /** Quiz questions answered during this rest */
  answered: number;
};

function toSetState(
  s: SessionExerciseItem["sets"][number],
  exerciseName: string
): SetState {
  const planned = parseFloat(s.plannedWeightKg ?? "0") || 0;
  // A logged set keeps what was lifted; an open one never starts at 0 kg by mistake
  const weight = s.isCompleted
    ? parseFloat(s.actualWeightKg ?? "0") || 0
    : proposedLoad(exerciseName, planned);
  return {
    reps: (s.actualReps ?? s.plannedReps ?? "").toString(),
    weightKg: weight.toString(),
    isCompleted: s.isCompleted,
    isPR: false,
  };
}

/**
 * Passes the weight just lifted on to the sets still to do. A plan with different
 * weights per set is left alone as long as the planned weight was respected.
 */
function carryWeight(
  exercise: SessionExerciseItem,
  states: SetStates,
  fromSetId: number,
  weight: number
): SetStates {
  const planned = (s: SessionExerciseItem["sets"][number]) =>
    proposedLoad(exercise.exercise.name, parseFloat(s.plannedWeightKg ?? "0") || 0);
  const from = exercise.sets.find((s) => s.id === fromSetId);
  if (!from) return states;

  const next = { ...states };
  for (const s of exercise.sets) {
    if (s.setNumber <= from.setNumber || next[s.id].isCompleted) continue;
    if (weight !== planned(from) || planned(s) === planned(from)) {
      next[s.id] = { ...next[s.id], weightKg: weight.toString() };
    }
  }
  return next;
}

function initSetStates(exercises: SessionExerciseItem[]): SetStates {
  return exercises.reduce<SetStates>((all, ex) => {
    let states: SetStates = {
      ...all,
      ...Object.fromEntries(ex.sets.map((s) => [s.id, toSetState(s, ex.exercise.name)])),
    };
    // Same carry-over when the session is reopened
    for (const s of ex.sets) {
      if (states[s.id].isCompleted) {
        states = carryWeight(ex, states, s.id, parseNumber(states[s.id].weightKg));
      }
    }
    return states;
  }, {});
}

function getInitialExerciseIdx(exercises: SessionExerciseItem[]): number {
  const idx = exercises.findIndex((ex) =>
    ex.isMobilityBlock ? !ex.mobilityDone : ex.sets.some((s) => !s.isCompleted)
  );
  return idx === -1 ? exercises.length - 1 : idx;
}

function parseNumber(value: string) {
  return parseFloat(value.replace(",", ".")) || 0;
}

function clock(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function ExecuteSession({
  session,
  actions = DEFAULT_ACTIONS,
}: {
  session: FullSession;
  /** Replaceable so the screen can be exercised without a database */
  actions?: SessionActions;
}) {
  const router = useRouter();
  const [started, setStarted] = useState(session.status !== "planned");
  const [startedAt, setStartedAt] = useState<Date | null>(session.startedAt);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [exercises, setExercises] = useState(session.exercises);
  const [currentIdx, setCurrentIdx] = useState(() =>
    getInitialExerciseIdx(session.exercises)
  );
  const [pickedSetId, setPickedSetId] = useState<number | null>(null);
  // Side the current exercise came from; null on first display
  const [enterFrom, setEnterFrom] = useState<"left" | "right" | null>(null);
  const [setStates, setSetStates] = useState(() => initSetStates(session.exercises));
  const [mobilityDone, setMobilityDone] = useState<Set<number>>(
    () => new Set(session.exercises.filter((e) => e.mobilityDone).map((e) => e.id))
  );
  const [rest, setRest] = useState<Rest | null>(null);
  const [feelingCheckOpen, setFeelingCheckOpen] = useState(false);
  const [feelingCheckDone, setFeelingCheckDone] = useState(!!session.feelingCheck);
  const [bonus, setBonus] = useState<{ exerciseName: string; reason: string } | null>(null);
  const [addingBonus, setAddingBonus] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [howToOpen, setHowToOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const microIdxRef = useRef(0);
  // Lives here so the next fiche is prepared before the first rest
  const learnQueue = useLearnQueue();
  const activePillRef = useRef<HTMLButtonElement>(null);

  const current = exercises[currentIdx];

  function isExerciseDone(ex: SessionExerciseItem) {
    if (ex.isMobilityBlock) return mobilityDone.has(ex.id);
    return ex.sets.every((s) => setStates[s.id]?.isCompleted);
  }

  const completedCount = exercises.filter(isExerciseDone).length;
  const allDone = completedCount === exercises.length;

  // Elapsed time since the first logged set
  useEffect(() => {
    if (!startedAt) return;
    const tick = () =>
      setElapsed(Math.max(0, Math.round((Date.now() - new Date(startedAt).getTime()) / 1000)));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [startedAt]);

  // Rest countdown, based on the clock so it stays right after the phone sleeps
  useEffect(() => {
    if (!rest?.endsAt) return;
    const interval = setInterval(() => {
      setRest((prev) => {
        if (!prev) return null;
        const secondsLeft = Math.max(0, Math.ceil((prev.endsAt - Date.now()) / 1000));
        if (secondsLeft === prev.secondsLeft) return prev;
        // The block stays at zero so a fiche being read does not vanish
        if (secondsLeft === 0) navigator.vibrate?.(200);
        return { ...prev, secondsLeft };
      });
    }, 250);
    return () => clearInterval(interval);
  }, [rest?.endsAt]);

  // Feeling check at midpoint
  useEffect(() => {
    if (feelingCheckDone) return;
    if (completedCount >= Math.floor(exercises.length / 2) && exercises.length > 1) {
      setFeelingCheckOpen(true);
    }
  }, [completedCount, exercises.length, feelingCheckDone]);

  useEffect(() => {
    activePillRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [currentIdx]);

  async function ensureStarted() {
    if (started) return;
    await actions.startSession(session.id);
    setStarted(true);
    setStartedAt((prev) => prev ?? new Date());
  }

  function goTo(idx: number) {
    if (idx !== currentIdx) {
      setEnterFrom(idx > currentIdx ? "right" : "left");
      window.scrollTo({ top: 0 });
    }
    setCurrentIdx(idx);
    setPickedSetId(null);
    setError(null);
  }

  function updateSet(setId: number, patch: Partial<SetState>) {
    setSetStates((prev) => ({ ...prev, [setId]: { ...prev[setId], ...patch } }));
  }

  function startRest(seconds: number, betweenExercises: boolean) {
    microIdxRef.current = (microIdxRef.current + 1) % MICRO_MOBILITY.length;
    setRest({
      endsAt: Date.now() + seconds * 1000,
      total: seconds,
      secondsLeft: seconds,
      microIdx: microIdxRef.current,
      betweenExercises,
      answered: 0,
    });
  }

  async function handleCompleteSet(setId: number) {
    const s = setStates[setId];
    const reps = Math.round(parseNumber(s.reps));
    const weight = parseNumber(s.weightKg);
    if (reps <= 0) {
      setError("Indique au moins une répétition.");
      return;
    }

    // Show the result at once, undo it if saving fails
    setError(null);
    setPickedSetId(null);
    updateSet(setId, { isCompleted: true });
    setSetStates((prev) => carryWeight(current, prev, setId, weight));
    const lastOfExercise = current.sets.every(
      (other) => other.id === setId || setStates[other.id]?.isCompleted
    );
    const lastOfSession =
      lastOfExercise && exercises.every((ex) => ex.id === current.id || isExerciseDone(ex));
    if (lastOfSession) setRest(null);
    else
      startRest(lastOfExercise ? BETWEEN_EXERCISES_SECONDS : restAfterSet(reps), lastOfExercise);

    try {
      await ensureStarted();
      const { isPR } = await actions.completeSet(setId, reps, weight);
      updateSet(setId, { isPR });
    } catch {
      updateSet(setId, { isCompleted: false });
      setPickedSetId(setId);
      setRest(null);
      setError("Série non enregistrée. Vérifie le réseau et valide à nouveau.");
    }
  }

  async function handleMobilityDone(sessionExerciseId: number) {
    setError(null);
    setMobilityDone((prev) => new Set([...prev, sessionExerciseId]));
    try {
      await ensureStarted();
      await actions.markMobilityDone(sessionExerciseId);
    } catch {
      setMobilityDone((prev) => {
        const next = new Set(prev);
        next.delete(sessionExerciseId);
        return next;
      });
      setError("Non enregistré. Vérifie le réseau et réessaie.");
    }
  }

  async function handleFeelingCheck(feeling: "great" | "okay" | "tired") {
    setFeelingCheckDone(true);
    setFeelingCheckOpen(false);
    try {
      await actions.saveFeelingCheck(session.id, feeling);
      if (feeling === "great") {
        const suggestion = await actions.getAIBonusExercise(
          session.id,
          exercises.map((e) => e.exercise.id)
        );
        if (suggestion) setBonus(suggestion);
      }
    } catch {
      setError("Ton ressenti n'a pas été enregistré.");
    }
  }

  async function handleAddBonus(exerciseName: string) {
    setAddingBonus(true);
    try {
      const added = await actions.addExerciseToSession(session.id, exerciseName);
      if (added) {
        setExercises((prev) => [...prev, added]);
        setSetStates((prev) => ({ ...prev, ...initSetStates([added]) }));
        goTo(exercises.length);
      }
      setBonus(null);
    } catch {
      setError("Exercice non ajouté. Réessaie.");
    } finally {
      setAddingBonus(false);
    }
  }

  async function handleFinish() {
    setFinishing(true);
    setError(null);
    try {
      await actions.completeSession(session.id, startedAt ?? new Date());
      router.push(`/session/${session.id}/review`);
    } catch {
      setFinishing(false);
      setError("Séance non terminée. Vérifie le réseau et réessaie.");
    }
  }

  if (!current) return null;

  const { exercise } = current;
  const isCurrentDone = isExerciseDone(current);
  const activeSet = current.isMobilityBlock
    ? undefined
    : (current.sets.find((s) => s.id === pickedSetId) ??
      current.sets.find((s) => !setStates[s.id]?.isCompleted) ??
      current.sets.at(-1));
  const activeState = activeSet ? setStates[activeSet.id] : undefined;
  const nextIdx = exercises.findIndex((ex, i) => i !== currentIdx && !isExerciseDone(ex));
  const plannedWeight = proposedLoad(
    exercise.name,
    parseFloat(activeSet?.plannedWeightKg ?? "0") || 0
  );
  const side = bestSide(exercise.muscleGroups);

  function step(field: "reps" | "weightKg", delta: number) {
    if (!activeSet || !activeState) return;
    const min = field === "reps" ? 1 : 0;
    const value = Math.max(min, parseNumber(activeState[field]) + delta);
    updateSet(activeSet.id, { [field]: (Math.round(value * 100) / 100).toString() });
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col gap-3 overflow-x-clip px-4 pt-[max(env(safe-area-inset-top),0.75rem)]">
      <h1 className="sr-only">Séance en cours</h1>

      {/* Top bar */}
      <header className="flex items-center justify-between gap-2">
        <Link
          href="/dashboard"
          aria-label="Quitter la séance"
          className="flex size-11 items-center justify-center rounded-full bg-secondary"
        >
          <X className="size-5" />
        </Link>
        <p className="flex h-11 items-center gap-2 rounded-full bg-secondary px-4 text-sm font-bold tabular-nums">
          <span>
            Exercice {currentIdx + 1}/{exercises.length}
          </span>
          {elapsed !== null && <span className="text-muted-foreground">{clock(elapsed)}</span>}
        </p>
        <button
          type="button"
          onClick={handleFinish}
          disabled={finishing}
          className="flex h-11 items-center rounded-full bg-secondary px-4 text-sm font-bold disabled:opacity-50"
        >
          {finishing ? <Loader2 className="size-5 animate-spin" aria-label="Enregistrement" /> : "Terminer"}
        </button>
      </header>

      {/* Exercises */}
      <nav aria-label="Exercices de la séance" className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
        {exercises.map((ex, i) => {
          const done = isExerciseDone(ex);
          const active = i === currentIdx;
          return (
            <button
              key={ex.id}
              ref={active ? activePillRef : undefined}
              type="button"
              onClick={() => goTo(i)}
              aria-current={active ? "step" : undefined}
              className={cn(
                "flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-bold transition-colors",
                active
                  ? "bg-white text-ink"
                  : done
                    ? "bg-leaf text-ink"
                    : "bg-card text-muted-foreground"
              )}
            >
              {done && <Check className="size-4" strokeWidth={3} aria-label="Terminé" />}
              {ex.exercise.name}
            </button>
          );
        })}
      </nav>

      {/* Keyed by exercise so each change replays the slide */}
      <div
        key={current.id}
        className={cn(
          "flex flex-col gap-3",
          enterFrom === "right" && "slide-from-right",
          enterFrom === "left" && "slide-from-left"
        )}
      >
        {/* Current exercise */}
        <section
          className={cn(
            "flex shrink-0 justify-between gap-3 overflow-hidden rounded-[2rem] bg-tangerine text-ink",
            rest ? "items-center p-3 pl-5" : "p-5 [@media(max-height:740px)]:p-4"
          )}
        >
          <div className="flex min-w-0 flex-col justify-between gap-4">
            <div>
              <h2
                className={cn(
                  "leading-[1.02] font-extrabold tracking-tight break-words",
                  rest ? "text-xl" : "text-4xl"
                )}
              >
                {exercise.name}
              </h2>
              <p className={cn("mt-2 text-sm font-semibold", rest && "hidden")}>
                {exercise.muscleGroups.map(muscleLabel).join(", ")}
              </p>
            </div>
            {!rest && (
              <button
                type="button"
                onClick={() => setHowToOpen(true)}
                className="flex h-11 w-fit items-center gap-2 rounded-full bg-ink px-4 text-sm font-bold text-white"
              >
                <Info className="size-4" /> Technique
              </button>
            )}
          </div>
          {rest ? (
            <button
              type="button"
              onClick={() => setHowToOpen(true)}
              aria-label="Technique"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-white"
            >
              <Info className="size-5" />
            </button>
          ) : (
          <BodyFigure
            side={side}
            region={bestRegion(exercise.muscleGroups)}
            tones={{ base: "#8f2f10", muscle: "#b2431d" }}
            fill={(keys) => {
              const rank = exercise.muscleGroups.findIndex((m) => keys.includes(m));
              return rank === -1 ? null : rank === 0 ? "#ffe05c" : "#ffffff";
            }}
            className="h-52 w-auto max-w-[45%] shrink-0 self-center [@media(max-height:740px)]:h-36"
          />
          )}
        </section>

        {/* AI bonus */}
        {bonus && (
          <div className="rise-in flex items-center gap-3 rounded-[2rem] bg-lilac p-3 pl-5 text-ink">
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-base font-extrabold">
                <Sparkles className="size-4 shrink-0" /> Bonus : {bonus.exerciseName}
              </p>
              <p className="text-sm font-medium">{bonus.reason}</p>
            </div>
            <button
              type="button"
              onClick={() => handleAddBonus(bonus.exerciseName)}
              disabled={addingBonus}
              aria-label={`Ajouter ${bonus.exerciseName}`}
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ink text-white disabled:opacity-60"
            >
              {addingBonus ? <Loader2 className="size-5 animate-spin" /> : <Plus className="size-6" strokeWidth={3} />}
            </button>
            <button
              type="button"
              onClick={() => setBonus(null)}
              aria-label="Ignorer le bonus"
              className="flex size-12 shrink-0 items-center justify-center rounded-full"
            >
              <X className="size-5" />
            </button>
          </div>
        )}

        {/* Sets */}
        {!current.isMobilityBlock && activeSet && activeState && (
          <>
            <ol className="-m-1 flex shrink-0 gap-2 overflow-x-auto p-1 [scrollbar-width:none]" aria-label="Séries">
              {current.sets.map((s, i) => {
                const state = setStates[s.id];
                const selected = s.id === activeSet.id;
                return (
                  <li key={s.id} className="min-w-14 flex-1">
                    <button
                      type="button"
                      onClick={() => setPickedSetId(s.id)}
                      aria-current={selected ? "true" : undefined}
                      aria-label={`Série ${i + 1}${state?.isCompleted ? ", terminée" : ""}${state?.isPR ? ", record personnel" : ""}`}
                      className={cn(
                        "flex h-12 w-full items-center justify-center gap-1 rounded-full text-base font-extrabold",
                        state?.isCompleted
                          ? "bg-leaf text-ink"
                          : selected
                            ? "bg-white text-ink"
                            : "border-2 border-dashed border-[#5a5a64] text-muted-foreground",
                        selected && state?.isCompleted && "ring-2 ring-white ring-offset-2 ring-offset-background"
                      )}
                    >
                      {state?.isPR ? (
                        <Trophy className="size-5" strokeWidth={2.5} />
                      ) : state?.isCompleted ? (
                        <Check className="size-5" strokeWidth={3} />
                      ) : (
                        i + 1
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>

            {!rest && (
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    { field: "weightKg", label: isBodyweight(exercise.name) ? "Lest (kg)" : "Charge (kg)", delta: WEIGHT_STEP, color: "bg-lemon", mode: "decimal" },
                    { field: "reps", label: "Répétitions", delta: 1, color: "bg-lilac", mode: "numeric" },
                  ] as const
                ).map(({ field, label, delta, color, mode }) => (
                  <div key={field} className={cn("flex flex-col items-center gap-1 rounded-[2rem] p-3 text-ink", color)}>
                    <label htmlFor={field} className="pt-1 text-sm font-bold">
                      {label}
                    </label>
                    <input
                      id={field}
                      type="text"
                      inputMode={mode}
                      value={activeState[field]}
                      disabled={activeState.isCompleted}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => updateSet(activeSet.id, { [field]: e.target.value })}
                      className={cn(
                        "w-full rounded-2xl bg-transparent text-center leading-none font-black tracking-tight tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ink",
                        activeState[field].length > 4 ? "text-5xl" : activeState[field].length > 3 ? "text-6xl" : "text-7xl"
                      )}
                    />
                    <div className="flex w-full justify-between">
                      {([-delta, delta] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => step(field, d)}
                          disabled={activeState.isCompleted}
                          aria-label={`${d < 0 ? "Retirer" : "Ajouter"} ${Math.abs(d)} ${field === "reps" ? "répétition" : "kg"}`}
                          className="flex size-14 items-center justify-center rounded-full bg-ink text-white transition-transform active:scale-90 disabled:opacity-25"
                        >
                          {d < 0 ? <Minus className="size-6" strokeWidth={3} /> : <Plus className="size-6" strokeWidth={3} />}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!rest && (
              <p className="text-center text-sm font-semibold text-muted-foreground">
                {activeState.isPR
                  ? "Record personnel sur cette série."
                  : `Prévu : ${activeSet.plannedReps ?? "?"} ${
                      plannedWeight > 0 ? `× ${plannedWeight} kg` : "répétitions au poids du corps"
                    }`}
              </p>
            )}
          </>
        )}

        {/* Rest */}
        {rest && (
          <>
            <section className="rise-in rounded-[2rem] bg-leaf p-5 text-ink" aria-label="Repos">
              <div className="flex items-end justify-between gap-3">
                <p className="text-base leading-tight font-bold">
                  {rest.secondsLeft === 0
                    ? "Repos terminé"
                    : rest.betweenExercises
                      ? "Repos avant l'exercice suivant"
                      : "Repos"}
                </p>
                <p role="timer" className="text-7xl leading-[0.85] font-black tracking-tight tabular-nums">
                  {clock(rest.secondsLeft)}
                </p>
              </div>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-ink/15">
                <div
                  className="h-full origin-left rounded-full bg-ink transition-transform duration-300 ease-linear"
                  style={{ transform: `scaleX(${rest.secondsLeft / rest.total})` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-sm font-semibold">{MICRO_MOBILITY[rest.microIdx]}</p>
                <button
                  type="button"
                  onClick={() =>
                    setRest((prev) =>
                      prev && {
                        ...prev,
                        endsAt: Math.max(prev.endsAt, Date.now()) + 30_000,
                        secondsLeft: prev.secondsLeft + 30,
                        total: Math.max(prev.total, prev.secondsLeft + 30),
                      }
                    )
                  }
                  className="h-11 shrink-0 rounded-full border-2 border-ink px-4 text-sm font-bold"
                >
                  Ajouter 30 s
                </button>
              </div>
            </section>
            <RestQuiz
              queue={learnQueue}
              answered={rest.answered}
              onAnswer={() =>
                setRest((prev) => prev && { ...prev, answered: prev.answered + 1 })
              }
            />
          </>
        )}

        {/* Mobility block */}
        {current.isMobilityBlock && (
          <section className="rounded-[2rem] bg-lilac p-5 text-ink">
            <p className="text-lg font-extrabold">Bloc mobilité</p>
            <p className="mt-2 text-base leading-relaxed">
              {exercise.instructions ?? "Bouge en douceur, sans forcer l'amplitude."}
            </p>
            <a
              href={videoUrl(exercise)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full border-2 border-ink text-base font-bold"
            >
              <ExternalLink className="size-5" /> Voir sur YouTube
            </a>
          </section>
        )}

      </div>

      {/* Primary action */}
      <div className="sticky bottom-0 mt-auto flex flex-col gap-2 bg-background pt-2 pb-[max(env(safe-area-inset-bottom),1rem)]">
        {error && (
          <p role="alert" className="rounded-3xl bg-destructive px-4 py-3 text-sm font-bold text-ink">
            {error}
          </p>
        )}

        {allDone ? (
          <PrimaryAction label="Terminer la séance" onClick={handleFinish} busy={finishing} />
        ) : isCurrentDone && nextIdx !== -1 ? (
          <PrimaryAction label="Exercice suivant" onClick={() => goTo(nextIdx)} icon="next" />
        ) : rest ? (
          <PrimaryAction
              label={rest.secondsLeft === 0 ? "Série suivante" : "Passer le repos"}
              onClick={() => setRest(null)}
              icon="next"
            />
        ) : current.isMobilityBlock ? (
          <PrimaryAction label="C'est fait" onClick={() => handleMobilityDone(current.id)} />
        ) : activeSet && activeState && !activeState.isCompleted ? (
          <PrimaryAction label="Valider la série" onClick={() => handleCompleteSet(activeSet.id)} />
        ) : (
          <PrimaryAction label="Série suivante" onClick={() => setPickedSetId(null)} icon="next" />
        )}
      </div>

      {/* How to perform */}
      <Sheet open={howToOpen} onOpenChange={setHowToOpen}>
        <SheetContent side="bottom" showCloseButton={false} className="mx-auto max-h-[80dvh] max-w-md gap-0 overflow-y-auto rounded-t-[2rem] border-0 bg-card p-6">
          <SheetHeader className="p-0">
            <SheetTitle className="text-2xl font-extrabold">{exercise.name}</SheetTitle>
            <SheetDescription className="text-base leading-relaxed text-foreground">
              {exercise.instructions ?? "Pas encore de consignes pour cet exercice."}
            </SheetDescription>
          </SheetHeader>
          <a
            href={videoUrl(exercise)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex h-12 items-center justify-center gap-2 rounded-full border-2 border-white text-base font-bold"
          >
            <ExternalLink className="size-5" /> Voir sur YouTube
          </a>
          <button
            type="button"
            onClick={() => setHowToOpen(false)}
            className="mt-2 h-12 rounded-full bg-white text-base font-bold text-ink"
          >
            Fermer
          </button>
        </SheetContent>
      </Sheet>

      {/* Feeling check */}
      <Sheet
        open={feelingCheckOpen}
        onOpenChange={(open) => {
          if (!open) {
            setFeelingCheckDone(true);
            setFeelingCheckOpen(false);
          }
        }}
      >
        <SheetContent side="bottom" showCloseButton={false} className="mx-auto max-w-md gap-3 rounded-t-[2rem] border-0 bg-card p-5 pb-[max(env(safe-area-inset-bottom),1.25rem)]">
          <SheetHeader className="p-0">
            <SheetTitle className="text-2xl font-extrabold">Comment tu te sens ?</SheetTitle>
            <SheetDescription className="sr-only">
              Choisis ton ressenti à mi-séance, ou ferme ce panneau.
            </SheetDescription>
          </SheetHeader>
          {FEELINGS.map(({ value, label, icon: Icon, color }) => (
            <button
              key={value}
              type="button"
              onClick={() => handleFeelingCheck(value)}
              className={cn("flex h-16 items-center gap-4 rounded-full px-6 text-lg font-extrabold text-ink", color)}
            >
              <Icon className="size-6" strokeWidth={2.5} /> {label}
            </button>
          ))}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function PrimaryAction({
  label,
  onClick,
  busy = false,
  icon = "check",
}: {
  label: string;
  onClick: () => void;
  busy?: boolean;
  icon?: "check" | "next";
}) {
  const Icon = busy ? Loader2 : icon === "next" ? ArrowRight : Check;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="flex h-20 w-full items-center justify-between rounded-full bg-white py-2 pr-2 pl-8 text-2xl font-extrabold text-ink transition-transform active:scale-[0.98] disabled:opacity-70"
    >
      {label}
      <span className="flex size-16 items-center justify-center rounded-full bg-ink text-white">
        <Icon className={cn("size-7", busy && "animate-spin")} strokeWidth={3} />
      </span>
    </button>
  );
}
