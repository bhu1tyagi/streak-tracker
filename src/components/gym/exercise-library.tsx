"use client";

import { useState, useMemo, useTransition } from "react";
import { Search, Plus } from "lucide-react";
import type { Exercise, MuscleGroup, ExerciseType } from "@/types/database";
import { addCustomExercise } from "@/actions/gym";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ExerciseLibraryProps {
  exercises: Exercise[];
  userId: string;
}

const MUSCLE_GROUPS: MuscleGroup[] = [
  "chest",
  "back",
  "shoulders",
  "biceps",
  "triceps",
  "forearms",
  "quadriceps",
  "hamstrings",
  "glutes",
  "calves",
  "abs",
  "cardio",
  "full_body",
  "other",
];

const EXERCISE_TYPES: ExerciseType[] = [
  "barbell",
  "dumbbell",
  "machine",
  "cable",
  "bodyweight",
  "cardio",
  "other",
];

export function ExerciseLibrary({ exercises, userId }: ExerciseLibraryProps) {
  const [search, setSearch] = useState("");
  const [filterGroup, setFilterGroup] = useState<MuscleGroup | "all">("all");
  const [addOpen, setAddOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Form state for custom exercise
  const [newName, setNewName] = useState("");
  const [newMuscleGroup, setNewMuscleGroup] = useState<MuscleGroup>("chest");
  const [newType, setNewType] = useState<ExerciseType>("barbell");

  const filtered = useMemo(() => {
    let result = exercises;

    if (filterGroup !== "all") {
      result = result.filter((e) => e.muscle_group === filterGroup);
    }

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter((e) => e.name.toLowerCase().includes(q));
    }

    return result;
  }, [exercises, search, filterGroup]);

  const grouped = useMemo(() => {
    const map = new Map<string, Exercise[]>();
    for (const ex of filtered) {
      const group = ex.muscle_group;
      if (!map.has(group)) map.set(group, []);
      map.get(group)!.push(ex);
    }
    return Array.from(map.entries());
  }, [filtered]);

  function handleAddExercise() {
    if (!newName.trim()) return;

    startTransition(async () => {
      try {
        await addCustomExercise(userId, {
          name: newName.trim(),
          muscle_group: newMuscleGroup,
          exercise_type: newType,
        });
        setAddOpen(false);
        setNewName("");
      } catch (err) {
        console.error("Failed to add exercise:", err);
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Search and add */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search exercises..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="mr-1 size-4" />
          Custom
        </Button>
      </div>

      {/* Filter chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          onClick={() => setFilterGroup("all")}
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
            filterGroup === "all"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          All
        </button>
        {MUSCLE_GROUPS.map((mg) => (
          <button
            key={mg}
            onClick={() => setFilterGroup(mg)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
              filterGroup === mg
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {mg.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Exercise list */}
      <div className="space-y-6">
        {grouped.map(([group, groupExercises]) => (
          <div key={group}>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {group.replace("_", " ")} ({groupExercises.length})
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {groupExercises.map((exercise) => (
                <Card key={exercise.id} size="sm">
                  <CardContent>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium">{exercise.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {exercise.muscle_group.replace("_", " ")}
                          {exercise.secondary_muscles?.length > 0 && (
                            <span>
                              {" "}
                              + {exercise.secondary_muscles.join(", ").replace(/_/g, " ")}
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="outline" className="capitalize">
                          {exercise.exercise_type}
                        </Badge>
                        {!exercise.is_global && (
                          <Badge variant="secondary">Custom</Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}

        {grouped.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No exercises found
          </p>
        )}
      </div>

      {/* Add custom exercise dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Custom Exercise</DialogTitle>
            <DialogDescription>
              Create a new exercise for your library.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="exercise-name">Name</Label>
              <Input
                id="exercise-name"
                placeholder="e.g. Incline Hammer Curl"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Muscle Group</Label>
              <Select
                value={newMuscleGroup}
                onValueChange={(val) => { if (val) setNewMuscleGroup(val as MuscleGroup); }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MUSCLE_GROUPS.map((mg) => (
                    <SelectItem key={mg} value={mg}>
                      <span className="capitalize">{mg.replace("_", " ")}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Exercise Type</Label>
              <Select
                value={newType}
                onValueChange={(val) => { if (val) setNewType(val as ExerciseType); }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EXERCISE_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      <span className="capitalize">{t}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button
              onClick={handleAddExercise}
              disabled={!newName.trim() || isPending}
            >
              {isPending ? "Adding..." : "Add Exercise"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
