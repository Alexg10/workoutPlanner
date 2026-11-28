"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { getExercises, type Exercise } from "@/lib/actions/exercises";
import { createSession, getLastExerciseData } from "@/lib/actions/sessions";
import {
  suggestSessionPlan,
  suggestReplacements,
  type Replacement,
  type SuggestedExercise,
} from "@/lib/actions/ai";
import { ReplacementCard } from "@/components/replacement-card";
import { VideoLink } from "@/components/video-link";
import { getMuscleRecencyMap, type MuscleRecencyMap } from "@/lib/actions/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ChevronUp,
  ChevronDown,
  ArrowLeft,
  Sparkles,
  Loader2,
  RefreshCw,
  Timer,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { DurationPicker } from "@/components/duration-picker";
import { estimateMinutes } from "@/lib/duration";
import { muscleLabel } from "@/lib/muscles";
import { proposedLoad } from "@/lib/loads";
import { BodyMap } from "@/components/body-map";

type PlanSet = { reps: number; weightKg: number };
type PlanExercise = {
  exercise: Exercise;
  sets: PlanSet[];
  isMobilityBlock: boolean;
  /** Set once removed: the two suggested alternatives, null while loading */
  replacing?: { options: Replacement[] | null };
};

function suggestedToPlan(suggested: SuggestedExercise[]): PlanExercise[] {
  return suggested.map((s) => ({
    exercise: s.exercise as Exercise,
    isMobilityBlock: s.isMobilityBlock,
    sets: s.sets.map((set) => ({
      reps: set.plannedReps,
      weightKg: set.plannedWeightKg,
    })),
  }));
}

export default function NewSessionPage() {
  const router = useRouter();
  const [library, setLibrary] = useState<Exercise[]>([]);
  const [plan, setPlan] = useState<PlanExercise[]>([]);
  const [rationale, setRationale] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<"duration" | "loading" | "ready" | "manual">("duration");
  const [minutes, setMinutes] = useState(45);
  const [aiError, setAiError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [recencyMap, setRecencyMap] = useState<MuscleRecencyMap>({});

  const sessionMuscles = useMemo(() => {
    const muscles = new Set<string>();
    plan
      .filter((item) => !item.replacing)
      .forEach((item) => item.exercise.muscleGroups.forEach((mg) => muscles.add(mg)));
    return muscles;
  }, [plan]);

  useEffect(() => {
    getExercises().then(setLibrary);
    getMuscleRecencyMap().then(setRecencyMap);
  }, []);

  async function loadAISuggestion() {
    setAiStatus("loading");
    setAiError(null);
    const result = await suggestSessionPlan(minutes).catch(() => ({
      status: "error" as const,
      message: "Pas de réponse. Vérifie le réseau.",
    }));
    if (result.status === "success") {
      setPlan(suggestedToPlan(result.exercises));
      setRationale(result.rationale);
      setAiStatus("ready");
    } else {
      setAiError(result.message);
      setAiStatus("manual");
    }
  }

  function buildManually() {
    setAiError(null);
    setRationale(null);
    setAiStatus("manual");
  }

  const showPlan = aiStatus === "ready" || aiStatus === "manual";
  const kept = plan.filter((item) => !item.replacing);
  const choosing = kept.length < plan.length;
  const estimate = estimateMinutes(kept);

  async function addExercise(ex: Exercise) {
    const lastSets = await getLastExerciseData(ex.id);
    const isMobility = ex.type === "mobility";
    let sets: PlanSet[];
    if (isMobility) {
      sets = [{ reps: 1, weightKg: 0 }];
    } else if (lastSets && lastSets.length > 0) {
      sets = lastSets.map((s) => ({
        reps: s.actualReps ?? s.plannedReps ?? 10,
        weightKg: proposedLoad(ex.name, parseFloat(s.actualWeightKg ?? s.plannedWeightKg ?? "0")),
      }));
    } else {
      sets = Array(3).fill({ reps: 10, weightKg: proposedLoad(ex.name, 0) });
    }
    setPlan((p) => [...p, { exercise: ex, sets, isMobilityBlock: isMobility }]);
    setPickerOpen(false);
  }

  // Items are matched by exercise id because the list can change while loading
  function setReplacing(exerciseId: number, replacing: PlanExercise["replacing"]) {
    setPlan((p) =>
      p.map((item) => (item.exercise.id === exerciseId ? { ...item, replacing } : item))
    );
  }

  async function removeExercise(item: PlanExercise) {
    const id = item.exercise.id;
    setReplacing(id, { options: null });
    const options = await suggestReplacements(
      id,
      plan.map((p) => p.exercise.id),
      item.sets.length
    ).catch(() => []);
    // Ignore the answer if the removal was undone or confirmed meanwhile
    setPlan((p) =>
      p.map((other) =>
        other.exercise.id === id && other.replacing
          ? { ...other, replacing: { options } }
          : other
      )
    );
  }

  function chooseReplacement(removedId: number, option: Replacement) {
    setPlan((p) => {
      // The same exercise may have been picked for another slot in the meantime
      if (p.some((item) => item.exercise.id === option.exercise.id)) return p;
      const [replacement] = suggestedToPlan([option]);
      return p.map((item) => (item.exercise.id === removedId ? replacement : item));
    });
  }

  function dropExercise(exerciseId: number) {
    setPlan((p) => p.filter((item) => item.exercise.id !== exerciseId));
  }

  function moveUp(idx: number) {
    if (idx === 0) return;
    setPlan((p) => {
      const next = [...p];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  }

  function moveDown(idx: number) {
    setPlan((p) => {
      if (idx >= p.length - 1) return p;
      const next = [...p];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next;
    });
  }

  function updateSet(exIdx: number, setIdx: number, field: keyof PlanSet, value: number) {
    setPlan((p) => {
      const next = [...p];
      next[exIdx] = {
        ...next[exIdx],
        sets: next[exIdx].sets.map((s, i) =>
          i === setIdx ? { ...s, [field]: value } : s
        ),
      };
      return next;
    });
  }

  function addSet(exIdx: number) {
    setPlan((p) => {
      const next = [...p];
      const last = next[exIdx].sets.at(-1) ?? { reps: 10, weightKg: 0 };
      next[exIdx] = { ...next[exIdx], sets: [...next[exIdx].sets, { ...last }] };
      return next;
    });
  }

  function removeSet(exIdx: number, setIdx: number) {
    setPlan((p) => {
      const next = [...p];
      if (next[exIdx].sets.length <= 1) return p;
      next[exIdx] = {
        ...next[exIdx],
        sets: next[exIdx].sets.filter((_, i) => i !== setIdx),
      };
      return next;
    });
  }

  async function handleStart() {
    if (kept.length === 0 || choosing) return;
    setSaving(true);
    const session = await createSession({
      date: format(new Date(), "yyyy-MM-dd"),
      exercises: kept.map((p) => ({
        exerciseId: p.exercise.id,
        isMobilityBlock: p.isMobilityBlock,
        sets: p.sets.map((s) => ({ plannedReps: s.reps, plannedWeightKg: s.weightKg })),
      })),
    });
    router.push(`/session/${session.id}`);
  }

  const filteredLibrary = library.filter(
    (e) => !search || e.name.toLowerCase().includes(search.toLowerCase())
  );
  const alreadyAdded = new Set(plan.map((p) => p.exercise.id));

  return (
    <div className="p-4 pb-24 space-y-4">
      <div className="pt-4 flex items-center gap-3">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon" aria-label="Retour">
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-semibold">Nouvelle séance</h1>
          <p className="text-xs text-muted-foreground">{format(new Date(), "EEEE d MMMM", { locale: fr })}</p>
        </div>
      </div>

      {aiStatus === "duration" && (
        <DurationPicker
          minutes={minutes}
          onChange={setMinutes}
          onSuggest={loadAISuggestion}
          onManual={buildManually}
        />
      )}

      {/* Time budget */}
      {showPlan && (
        <div className="flex items-center gap-3 rounded-full bg-lemon py-2 pr-2 pl-4 text-ink">
          <Timer className="size-5 shrink-0" />
          <p className="flex-1 text-sm font-bold" aria-live="polite">
            {plan.length > 0 ? `Environ ${estimate} min sur ${minutes}` : `${minutes} min disponibles`}
            {estimate > minutes && " : trop long"}
          </p>
          <button
            type="button"
            onClick={() => setAiStatus("duration")}
            className="h-10 rounded-full bg-ink px-4 text-sm font-bold text-white"
          >
            Changer
          </button>
        </div>
      )}

      {/* AI status banner */}
      {aiStatus === "loading" && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin shrink-0" />
          Préparation d&apos;une séance de {minutes} minutes...
        </div>
      )}

      {aiStatus === "ready" && rationale && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
          <Sparkles className="size-4 text-primary shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground italic leading-relaxed">{rationale}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 shrink-0"
            onClick={loadAISuggestion}
            title="Proposer une autre séance"
            aria-label="Proposer une autre séance"
          >
            <RefreshCw className="size-3.5" />
          </Button>
        </div>
      )}

      {aiStatus === "manual" && aiError && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 text-xs text-muted-foreground">
          <Sparkles className="size-4 shrink-0" />
          {aiError}{" "}
          <button className="underline" onClick={loadAISuggestion}>Réessayer</button>
        </div>
      )}

      {/* Muscle map */}
      {showPlan && (
        <div className="bg-card rounded-2xl p-4 border border-border/50">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
            {sessionMuscles.size > 0 ? "Muscles ciblés" : "Aucun muscle sélectionné"}
          </p>
          <BodyMap recencyMap={recencyMap} sessionMuscles={sessionMuscles} />
        </div>
      )}

      {/* Exercise list */}
      {showPlan && (
        <>
          {plan.length === 0 ? (
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <p className="text-muted-foreground text-sm mb-3">Aucun exercice pour l&apos;instant.</p>
              <Button variant="outline" onClick={() => setPickerOpen(true)}>
                <Plus className="size-4 mr-1" /> Ajouter un exercice
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {plan.map((item, exIdx) => item.replacing ? (
                <ReplacementCard
                  key={item.exercise.id}
                  removedName={item.exercise.name}
                  options={item.replacing.options}
                  onChoose={(option) => chooseReplacement(item.exercise.id, option)}
                  onUndo={() => setReplacing(item.exercise.id, undefined)}
                  onDrop={() => dropExercise(item.exercise.id)}
                />
              ) : (
                <div key={item.exercise.id} className="border rounded-lg p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col gap-0.5">
                      <Button variant="ghost" size="icon" className="size-5" onClick={() => moveUp(exIdx)} disabled={exIdx === 0}>
                        <ChevronUp className="size-3" />
                      </Button>
                      <Button variant="ghost" size="icon" className="size-5" onClick={() => moveDown(exIdx)} disabled={exIdx === plan.length - 1}>
                        <ChevronDown className="size-3" />
                      </Button>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{item.exercise.name}</p>
                      <Badge variant={item.isMobilityBlock ? "secondary" : "outline"} className="text-[10px] py-0">
                        {item.isMobilityBlock ? "mobilité" : "force"}
                      </Badge>
                    </div>
                    <VideoLink exercise={item.exercise} compact />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-11 text-destructive hover:text-destructive"
                      onClick={() => removeExercise(item)}
                      aria-label={`Supprimer ${item.exercise.name}`}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>

                  {!item.isMobilityBlock && (
                    <div className="space-y-1.5 pl-7">
                      <div className="grid grid-cols-[1fr_1fr_auto] gap-2 text-xs text-muted-foreground px-1">
                        <span>Reps</span>
                        <span>Charge (kg)</span>
                        <span className="w-6" />
                      </div>
                      {item.sets.map((s, setIdx) => (
                        <div key={setIdx} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
                          <Input
                            type="number"
                            value={s.reps}
                            min={1}
                            className="h-8 text-sm"
                            onChange={(e) => updateSet(exIdx, setIdx, "reps", parseInt(e.target.value) || 0)}
                          />
                          <Input
                            type="number"
                            value={s.weightKg}
                            min={0}
                            step={0.5}
                            className="h-8 text-sm"
                            onChange={(e) => updateSet(exIdx, setIdx, "weightKg", parseFloat(e.target.value) || 0)}
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={() => removeSet(exIdx, setIdx)}
                            disabled={item.sets.length <= 1}
                          >
                            <Minus className="size-3" />
                          </Button>
                        </div>
                      ))}
                      <Button variant="ghost" size="sm" className="h-7 text-xs pl-1" onClick={() => addSet(exIdx)}>
                        <Plus className="size-3 mr-1" /> Ajouter une série
                      </Button>
                    </div>
                  )}
                  {item.isMobilityBlock && (
                    <p className="text-xs text-muted-foreground pl-7">À suivre pendant la séance, puis à marquer comme fait.</p>
                  )}
                </div>
              ))}

              <Button variant="outline" className="w-full" onClick={() => setPickerOpen(true)}>
                <Plus className="size-4 mr-1" /> Ajouter un exercice
              </Button>
            </div>
          )}

          {plan.length > 0 && (
            <div className="fixed bottom-24 left-0 right-0 px-4 max-w-lg mx-auto">
              <Button className="w-full h-14 text-base disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-100" onClick={handleStart} disabled={saving || choosing || kept.length === 0}>
                {saving ? "Création..." : choosing ? "Choisis un remplacement" : "Démarrer la séance"}
              </Button>
            </div>
          )}
        </>
      )}

      {/* Exercise picker */}
      <Sheet open={pickerOpen} onOpenChange={setPickerOpen}>
        <SheetContent side="bottom" className="h-[75vh] px-0">
          <SheetHeader className="px-4 pb-3">
            <SheetTitle>Ajouter un exercice</SheetTitle>
          </SheetHeader>
          <div className="px-4 pb-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input placeholder="Rechercher..." className="pl-8" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="overflow-y-auto h-[calc(100%-7rem)]">
            {["strength", "mobility"].map((type) => {
              const group = filteredLibrary.filter((e) => e.type === type);
              if (group.length === 0) return null;
              return (
                <div key={type}>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-4 py-2 bg-muted/50">
                    {type === "strength" ? "Force" : "Mobilité"}
                  </p>
                  {group.map((ex, i) => (
                    <div key={ex.id}>
                      <div className="flex items-center gap-2 pr-4">
                        <button
                          className="flex min-w-0 flex-1 items-center justify-between gap-2 py-3 pl-4 hover:bg-muted/50 transition-colors disabled:opacity-40"
                          onClick={() => addExercise(ex)}
                          disabled={alreadyAdded.has(ex.id)}
                        >
                          <div className="text-left">
                            <p className="text-sm font-medium">{ex.name}</p>
                            <p className="text-xs text-muted-foreground">{ex.muscleGroups.map(muscleLabel).join(", ")}</p>
                          </div>
                          {alreadyAdded.has(ex.id) && (
                            <Badge variant="secondary" className="text-[10px]">Ajouté</Badge>
                          )}
                        </button>
                        <VideoLink exercise={ex} compact />
                      </div>
                      {i < group.length - 1 && <Separator />}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
