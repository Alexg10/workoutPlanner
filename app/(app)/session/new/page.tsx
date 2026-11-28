"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { getExercises, type Exercise } from "@/lib/actions/exercises";
import { createSession, getLastExerciseData } from "@/lib/actions/sessions";
import { suggestSessionPlan, type SuggestedExercise } from "@/lib/actions/ai";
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
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { BodyMap } from "@/components/body-map";

type PlanSet = { reps: number; weightKg: number };
type PlanExercise = {
  exercise: Exercise;
  sets: PlanSet[];
  isMobilityBlock: boolean;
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
  const [aiStatus, setAiStatus] = useState<"loading" | "ready" | "manual">("loading");
  const [aiError, setAiError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [recencyMap, setRecencyMap] = useState<MuscleRecencyMap>({});

  const sessionMuscles = useMemo(() => {
    const muscles = new Set<string>();
    plan.forEach((item) => item.exercise.muscleGroups.forEach((mg) => muscles.add(mg)));
    return muscles;
  }, [plan]);

  useEffect(() => {
    getExercises().then(setLibrary);
    getMuscleRecencyMap().then(setRecencyMap);
    loadAISuggestion();
  }, []);

  async function loadAISuggestion() {
    setAiStatus("loading");
    const result = await suggestSessionPlan();
    if (result.status === "success") {
      setPlan(suggestedToPlan(result.exercises));
      setRationale(result.rationale);
      setAiStatus("ready");
    } else {
      setAiError(result.message);
      setAiStatus("manual");
    }
  }

  async function addExercise(ex: Exercise) {
    const lastSets = await getLastExerciseData(ex.id);
    const isMobility = ex.type === "mobility";
    let sets: PlanSet[];
    if (isMobility) {
      sets = [{ reps: 1, weightKg: 0 }];
    } else if (lastSets && lastSets.length > 0) {
      sets = lastSets.map((s) => ({
        reps: s.actualReps ?? s.plannedReps ?? 10,
        weightKg: parseFloat(s.actualWeightKg ?? s.plannedWeightKg ?? "0"),
      }));
    } else {
      sets = Array(3).fill({ reps: 10, weightKg: 0 });
    }
    setPlan((p) => [...p, { exercise: ex, sets, isMobilityBlock: isMobility }]);
    setPickerOpen(false);
  }

  function removeExercise(idx: number) {
    setPlan((p) => p.filter((_, i) => i !== idx));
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
    if (plan.length === 0) return;
    setSaving(true);
    const session = await createSession({
      date: format(new Date(), "yyyy-MM-dd"),
      exercises: plan.map((p) => ({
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
    <div className="p-4 space-y-4">
      <div className="pt-4 flex items-center gap-3">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-semibold">Today's session</h1>
          <p className="text-xs text-muted-foreground">{format(new Date(), "EEEE d MMMM")}</p>
        </div>
      </div>

      {/* AI status banner */}
      {aiStatus === "loading" && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin shrink-0" />
          AI is building your session...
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
            title="Regenerate"
          >
            <RefreshCw className="size-3.5" />
          </Button>
        </div>
      )}

      {aiStatus === "manual" && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 text-xs text-muted-foreground">
          <Sparkles className="size-4 shrink-0" />
          {aiError ?? "AI unavailable."}{" "}
          <button className="underline" onClick={loadAISuggestion}>Retry</button>
        </div>
      )}

      {/* Muscle map */}
      {aiStatus !== "loading" && (
        <div className="bg-card rounded-2xl p-4 border border-border/50">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
            {sessionMuscles.size > 0 ? "Muscles targeted" : "No muscles selected yet"}
          </p>
          <BodyMap recencyMap={recencyMap} sessionMuscles={sessionMuscles} />
        </div>
      )}

      {/* Exercise list */}
      {aiStatus !== "loading" && (
        <>
          {plan.length === 0 ? (
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <p className="text-muted-foreground text-sm mb-3">No exercises yet.</p>
              <Button variant="outline" onClick={() => setPickerOpen(true)}>
                <Plus className="size-4 mr-1" /> Add exercise
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {plan.map((item, exIdx) => (
                <div key={`${item.exercise.id}-${exIdx}`} className="border rounded-lg p-3 space-y-2">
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
                        {item.isMobilityBlock ? "mobility" : "strength"}
                      </Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive hover:text-destructive"
                      onClick={() => removeExercise(exIdx)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>

                  {!item.isMobilityBlock && (
                    <div className="space-y-1.5 pl-7">
                      <div className="grid grid-cols-[1fr_1fr_auto] gap-2 text-xs text-muted-foreground px-1">
                        <span>Reps</span>
                        <span>Weight (kg)</span>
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
                        <Plus className="size-3 mr-1" /> Add set
                      </Button>
                    </div>
                  )}
                  {item.isMobilityBlock && (
                    <p className="text-xs text-muted-foreground pl-7">Follow-along — mark as done during session.</p>
                  )}
                </div>
              ))}

              <Button variant="outline" className="w-full" onClick={() => setPickerOpen(true)}>
                <Plus className="size-4 mr-1" /> Add exercise
              </Button>
            </div>
          )}

          {plan.length > 0 && (
            <div className="fixed bottom-20 left-0 right-0 px-4 max-w-lg mx-auto">
              <Button className="w-full h-12 text-base" onClick={handleStart} disabled={saving}>
                {saving ? "Creating..." : "Start session"}
              </Button>
            </div>
          )}
        </>
      )}

      {/* Exercise picker */}
      <Sheet open={pickerOpen} onOpenChange={setPickerOpen}>
        <SheetContent side="bottom" className="h-[75vh] px-0">
          <SheetHeader className="px-4 pb-3">
            <SheetTitle>Add exercise</SheetTitle>
          </SheetHeader>
          <div className="px-4 pb-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input placeholder="Search..." className="pl-8" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="overflow-y-auto h-[calc(100%-7rem)]">
            {["strength", "mobility"].map((type) => {
              const group = filteredLibrary.filter((e) => e.type === type);
              if (group.length === 0) return null;
              return (
                <div key={type}>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-4 py-2 bg-muted/50">
                    {type}
                  </p>
                  {group.map((ex, i) => (
                    <div key={ex.id}>
                      <button
                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors disabled:opacity-40"
                        onClick={() => addExercise(ex)}
                        disabled={alreadyAdded.has(ex.id)}
                      >
                        <div className="text-left">
                          <p className="text-sm font-medium">{ex.name}</p>
                          <p className="text-xs text-muted-foreground">{ex.muscleGroups.join(", ")}</p>
                        </div>
                        {alreadyAdded.has(ex.id) && (
                          <Badge variant="secondary" className="text-[10px]">Added</Badge>
                        )}
                      </button>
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
