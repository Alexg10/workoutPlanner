"use client";

import { useState, useEffect } from "react";
import {
  getExercises,
  createExercise,
  updateExercise,
  deleteExercise,
  type Exercise,
} from "@/lib/actions/exercises";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Pencil, Trash2, Plus, Search } from "lucide-react";

const MUSCLE_OPTIONS = [
  "quads", "glutes", "hamstrings", "calves", "lower back", "back",
  "upper back", "chest", "shoulders", "triceps", "biceps", "core",
  "hips", "hip flexors", "spine", "thoracic",
];

type ExerciseForm = {
  name: string;
  type: "strength" | "mobility";
  muscleGroups: string[];
  instructions: string;
  youtubeUrl: string;
};

const emptyForm: ExerciseForm = {
  name: "",
  type: "strength",
  muscleGroups: [],
  instructions: "",
  youtubeUrl: "",
};

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "strength" | "mobility">("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Exercise | null>(null);
  const [form, setForm] = useState<ExerciseForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  async function load() {
    const data = await getExercises();
    setExercises(data);
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(ex: Exercise) {
    setEditing(ex);
    setForm({
      name: ex.name,
      type: ex.type,
      muscleGroups: ex.muscleGroups,
      instructions: ex.instructions ?? "",
      youtubeUrl: ex.youtubeUrl ?? "",
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!form.name.trim()) return;
    setSaving(true);
    const data = {
      name: form.name.trim(),
      type: form.type,
      muscleGroups: form.muscleGroups,
      instructions: form.instructions || undefined,
      youtubeUrl: form.youtubeUrl || undefined,
    };
    if (editing) {
      await updateExercise(editing.id, data);
    } else {
      await createExercise(data);
    }
    await load();
    setDialogOpen(false);
    setSaving(false);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this exercise?")) return;
    await deleteExercise(id);
    await load();
  }

  function toggleMuscle(m: string) {
    setForm((f) => ({
      ...f,
      muscleGroups: f.muscleGroups.includes(m)
        ? f.muscleGroups.filter((x) => x !== m)
        : [...f.muscleGroups, m],
    }));
  }

  const filtered = exercises.filter((e) => {
    const matchesFilter = filter === "all" || e.type === filter;
    const matchesSearch =
      !search || e.name.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="p-4 space-y-4">
      <div className="pt-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Exercises</h1>
        <Button size="sm" onClick={openCreate}>
          <Plus className="size-4 mr-1" /> Add
        </Button>
      </div>

      {/* Search + filter */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="strength">Strength</SelectItem>
            <SelectItem value="mobility">Mobility</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      <div className="space-y-1">
        {filtered.map((ex, i) => (
          <div key={ex.id}>
            <div className="flex items-center gap-3 py-3">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{ex.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                  <Badge
                    variant={ex.type === "strength" ? "default" : "secondary"}
                    className="text-[10px] py-0"
                  >
                    {ex.type}
                  </Badge>
                  {ex.muscleGroups.slice(0, 2).map((m) => (
                    <span key={m} className="text-[10px] text-muted-foreground">
                      {m}
                    </span>
                  ))}
                  {ex.muscleGroups.length > 2 && (
                    <span className="text-[10px] text-muted-foreground">
                      +{ex.muscleGroups.length - 2}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  onClick={() => openEdit(ex)}
                >
                  <Pencil className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 text-destructive hover:text-destructive"
                  onClick={() => handleDelete(ex.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
            {i < filtered.length - 1 && <Separator />}
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-muted-foreground text-sm py-8">
            No exercises found.
          </p>
        )}
      </div>

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit exercise" : "New exercise"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Squat"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select
                value={form.type}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, type: v as "strength" | "mobility" }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="strength">Strength</SelectItem>
                  <SelectItem value="mobility">Mobility</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Muscle groups</Label>
              <div className="flex flex-wrap gap-1.5">
                {MUSCLE_OPTIONS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleMuscle(m)}
                    className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                      form.muscleGroups.includes(m)
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border text-muted-foreground hover:border-foreground"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Instructions</Label>
              <Textarea
                value={form.instructions}
                onChange={(e) =>
                  setForm((f) => ({ ...f, instructions: e.target.value }))
                }
                placeholder="How to perform this exercise..."
                rows={3}
              />
            </div>
            <div className="space-y-1.5">
              <Label>YouTube URL (optional)</Label>
              <Input
                value={form.youtubeUrl}
                onChange={(e) =>
                  setForm((f) => ({ ...f, youtubeUrl: e.target.value }))
                }
                placeholder="https://youtube.com/..."
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
