"use client";

import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import type { Exercise, MuscleGroup } from "@/types/database";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface ExercisePickerProps {
  exercises: Exercise[];
  onSelect: (exercise: Exercise) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MUSCLE_GROUPS: { value: MuscleGroup | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "chest", label: "Chest" },
  { value: "back", label: "Back" },
  { value: "shoulders", label: "Shoulders" },
  { value: "biceps", label: "Biceps" },
  { value: "triceps", label: "Triceps" },
  { value: "forearms", label: "Forearms" },
  { value: "quadriceps", label: "Quads" },
  { value: "hamstrings", label: "Hamstrings" },
  { value: "glutes", label: "Glutes" },
  { value: "calves", label: "Calves" },
  { value: "abs", label: "Abs" },
  { value: "cardio", label: "Cardio" },
  { value: "full_body", label: "Full Body" },
  { value: "other", label: "Other" },
];

const TYPE_COLORS: Record<string, string> = {
  barbell: "default",
  dumbbell: "secondary",
  machine: "outline",
  cable: "outline",
  bodyweight: "secondary",
  cardio: "secondary",
  other: "outline",
};

export function ExercisePicker({
  exercises,
  onSelect,
  open,
  onOpenChange,
}: ExercisePickerProps) {
  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<MuscleGroup | "all">(
    "all"
  );

  const filtered = useMemo(() => {
    let result = exercises;

    if (selectedGroup !== "all") {
      result = result.filter((e) => e.muscle_group === selectedGroup);
    }

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter((e) => e.name.toLowerCase().includes(q));
    }

    return result;
  }, [exercises, search, selectedGroup]);

  // Group by muscle group
  const grouped = useMemo(() => {
    const map = new Map<string, Exercise[]>();
    for (const ex of filtered) {
      const group = ex.muscle_group;
      if (!map.has(group)) map.set(group, []);
      map.get(group)!.push(ex);
    }
    return Array.from(map.entries());
  }, [filtered]);

  function handleSelect(exercise: Exercise) {
    onSelect(exercise);
    onOpenChange(false);
    setSearch("");
    setSelectedGroup("all");
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[85vh]">
        <SheetHeader>
          <SheetTitle>Select Exercise</SheetTitle>
        </SheetHeader>

        <div className="px-4 space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search exercises..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Muscle group filter chips */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {MUSCLE_GROUPS.map((mg) => (
              <button
                key={mg.value}
                onClick={() => setSelectedGroup(mg.value)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  selectedGroup === mg.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {mg.label}
              </button>
            ))}
          </div>
        </div>

        {/* Exercise list */}
        <ScrollArea className="flex-1 px-4 mt-2">
          <div className="space-y-4 pb-4">
            {grouped.map(([group, groupExercises]) => (
              <div key={group}>
                <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {group.replace("_", " ")}
                </h3>
                <div className="space-y-0.5">
                  {groupExercises.map((exercise) => (
                    <button
                      key={exercise.id}
                      onClick={() => handleSelect(exercise)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-muted"
                    >
                      <div>
                        <p className="text-sm font-medium">{exercise.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {exercise.muscle_group.replace("_", " ")}
                        </p>
                      </div>
                      <Badge
                        variant={
                          (TYPE_COLORS[exercise.exercise_type] as any) ||
                          "outline"
                        }
                      >
                        {exercise.exercise_type}
                      </Badge>
                    </button>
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
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
