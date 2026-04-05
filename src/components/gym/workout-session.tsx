"use client";

import { useState, useEffect, useCallback, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus,
  Trash2,
  Check,
  X,
  Flame,
  ChevronDown,
  Timer,
  Save,
} from "lucide-react";
import type { Exercise } from "@/types/database";
import {
  useWorkoutStore,
  type ActiveSet,
} from "@/stores/workout-store";
import { saveWorkout } from "@/actions/gym";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExercisePicker } from "@/components/gym/exercise-picker";
import { RestTimer } from "@/components/gym/rest-timer";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

interface WorkoutSessionProps {
  exercises: Exercise[];
  userId: string;
}

function ElapsedTimer({ startedAt }: { startedAt: string }) {
  const [elapsed, setElapsed] = useState("");

  useEffect(() => {
    function update() {
      const diff = Date.now() - new Date(startedAt).getTime();
      const hrs = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      if (hrs > 0) {
        setElapsed(
          `${hrs}:${mins.toString().padStart(2, "0")}:${secs
            .toString()
            .padStart(2, "0")}`
        );
      } else {
        setElapsed(
          `${mins}:${secs.toString().padStart(2, "0")}`
        );
      }
    }
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [startedAt]);

  return (
    <span className="font-mono text-sm text-muted-foreground tabular-nums">
      {elapsed}
    </span>
  );
}

export function WorkoutSession({ exercises, userId }: WorkoutSessionProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [showRestTimer, setShowRestTimer] = useState(false);

  const store = useWorkoutStore();

  // Auto-start workout if not already active
  useEffect(() => {
    if (!store.isActive) {
      store.startWorkout();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddExercise = useCallback(
    (exercise: Exercise) => {
      store.addExercise({
        id: exercise.id,
        name: exercise.name,
        muscle_group: exercise.muscle_group,
      });
    },
    [store]
  );

  const handleFinish = useCallback(() => {
    const payload = store.getPayload(userId);

    // Check if there are any completed sets
    const totalSets = payload.exercises.reduce(
      (sum, ex) => sum + ex.sets.length,
      0
    );
    if (totalSets === 0) {
      alert("Complete at least one set before finishing.");
      return;
    }

    startTransition(async () => {
      try {
        await saveWorkout(payload);
        store.discardWorkout();
        router.push("/gym");
      } catch (err) {
        console.error("Failed to save workout:", err);
        alert("Failed to save workout. Please try again.");
      }
    });
  }, [store, userId, router]);

  const handleDiscard = useCallback(() => {
    store.discardWorkout();
    router.push("/gym");
  }, [store, router]);

  if (!store.isActive || !store.startedAt) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 space-y-1">
          <Input
            value={store.workoutName}
            onChange={(e) => store.setWorkoutName(e.target.value)}
            className="h-9 text-lg font-bold border-none px-0 focus-visible:ring-0 focus-visible:border-transparent"
            placeholder="Workout name"
          />
          <div className="flex items-center gap-3">
            <ElapsedTimer startedAt={store.startedAt} />
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setShowRestTimer(!showRestTimer)}
            >
              <Timer className="mr-1 size-3" />
              Rest
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setDiscardOpen(true)}
          >
            <X className="mr-1 size-3.5" />
            Discard
          </Button>
          <Button size="sm" onClick={handleFinish} disabled={isPending}>
            <Save className="mr-1 size-3.5" />
            {isPending ? "Saving..." : "Finish"}
          </Button>
        </div>
      </div>

      {/* Rest timer */}
      {showRestTimer && (
        <Card size="sm">
          <CardContent>
            <RestTimer />
          </CardContent>
        </Card>
      )}

      {/* Exercises */}
      <AnimatePresence mode="popLayout">
        {store.exercises.map((exercise, exIndex) => (
          <motion.div
            key={exercise.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.2 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CardTitle>{exercise.exerciseName}</CardTitle>
                    <Badge variant="secondary" className="capitalize">
                      {exercise.muscleGroup.replace("_", " ")}
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => store.removeExercise(exIndex)}
                  >
                    <Trash2 className="size-3.5 text-muted-foreground" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Set table header */}
                <div className="mb-1 grid grid-cols-[2rem_1fr_1fr_3rem_4.5rem_2rem] items-center gap-1.5 px-1 text-xs font-medium text-muted-foreground">
                  <span>Set</span>
                  <span>Weight</span>
                  <span>Reps</span>
                  <span>RPE</span>
                  <span>Flags</span>
                  <span />
                </div>

                {/* Set rows */}
                <AnimatePresence mode="popLayout">
                  {exercise.sets.map((set, setIndex) => (
                    <SetRow
                      key={set.id}
                      set={set}
                      setIndex={setIndex}
                      exerciseIndex={exIndex}
                    />
                  ))}
                </AnimatePresence>

                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2 w-full"
                  onClick={() => store.addSet(exIndex)}
                >
                  <Plus className="mr-1 size-3.5" />
                  Add Set
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Add exercise button */}
      <Button
        variant="outline"
        className="w-full"
        onClick={() => setPickerOpen(true)}
      >
        <Plus className="mr-1.5 size-4" />
        Add Exercise
      </Button>

      {/* Exercise picker */}
      <ExercisePicker
        exercises={exercises}
        onSelect={handleAddExercise}
        open={pickerOpen}
        onOpenChange={setPickerOpen}
      />

      {/* Discard confirmation */}
      <Dialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Discard Workout?</DialogTitle>
            <DialogDescription>
              All progress for this workout will be lost. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button variant="destructive" onClick={handleDiscard}>
              Discard
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SetRow({
  set,
  setIndex,
  exerciseIndex,
}: {
  set: ActiveSet;
  setIndex: number;
  exerciseIndex: number;
}) {
  const updateSet = useWorkoutStore((s) => s.updateSet);
  const removeSet = useWorkoutStore((s) => s.removeSet);
  const completeSet = useWorkoutStore((s) => s.completeSet);

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.15 }}
      className={`grid grid-cols-[2rem_1fr_1fr_3rem_4.5rem_2rem] items-center gap-1.5 rounded-md px-1 py-1 ${
        set.isCompleted ? "bg-green-500/5" : ""
      }`}
    >
      {/* Set number */}
      <span className="text-center text-xs font-medium text-muted-foreground">
        {set.isWarmup ? "W" : setIndex + 1}
      </span>

      {/* Weight */}
      <Input
        type="number"
        placeholder="kg"
        value={set.weight ?? ""}
        onChange={(e) =>
          updateSet(exerciseIndex, setIndex, {
            weight: e.target.value ? parseFloat(e.target.value) : null,
          })
        }
        className="h-7 text-xs tabular-nums"
        min={0}
        step={0.5}
      />

      {/* Reps */}
      <Input
        type="number"
        placeholder="reps"
        value={set.reps ?? ""}
        onChange={(e) =>
          updateSet(exerciseIndex, setIndex, {
            reps: e.target.value ? parseInt(e.target.value, 10) : null,
          })
        }
        className="h-7 text-xs tabular-nums"
        min={0}
      />

      {/* RPE */}
      <Input
        type="number"
        placeholder="RPE"
        value={set.rpe ?? ""}
        onChange={(e) =>
          updateSet(exerciseIndex, setIndex, {
            rpe: e.target.value ? parseFloat(e.target.value) : null,
          })
        }
        className="h-7 text-xs tabular-nums"
        min={1}
        max={10}
        step={0.5}
      />

      {/* Flags */}
      <div className="flex items-center gap-0.5">
        <button
          title="Warmup"
          onClick={() =>
            updateSet(exerciseIndex, setIndex, {
              isWarmup: !set.isWarmup,
            })
          }
          className={`rounded px-1 py-0.5 text-[10px] font-medium transition-colors ${
            set.isWarmup
              ? "bg-yellow-500/20 text-yellow-600"
              : "text-muted-foreground/50 hover:text-muted-foreground"
          }`}
        >
          W
        </button>
        <button
          title="Dropset"
          onClick={() =>
            updateSet(exerciseIndex, setIndex, {
              isDropset: !set.isDropset,
            })
          }
          className={`rounded px-1 py-0.5 text-[10px] font-medium transition-colors ${
            set.isDropset
              ? "bg-blue-500/20 text-blue-600"
              : "text-muted-foreground/50 hover:text-muted-foreground"
          }`}
        >
          D
        </button>
        <button
          title="To failure"
          onClick={() =>
            updateSet(exerciseIndex, setIndex, {
              isFailure: !set.isFailure,
            })
          }
          className={`rounded px-1 py-0.5 text-[10px] font-medium transition-colors ${
            set.isFailure
              ? "bg-red-500/20 text-red-600"
              : "text-muted-foreground/50 hover:text-muted-foreground"
          }`}
        >
          F
        </button>
      </div>

      {/* Complete / Remove */}
      <div className="flex items-center">
        {set.isCompleted ? (
          <button
            onClick={() => completeSet(exerciseIndex, setIndex)}
            className="flex size-6 items-center justify-center rounded-full bg-green-500 text-white transition-colors hover:bg-green-600"
          >
            <Check className="size-3" />
          </button>
        ) : (
          <button
            onClick={() => {
              if (set.weight != null && set.reps != null) {
                completeSet(exerciseIndex, setIndex);
              }
            }}
            className="flex size-6 items-center justify-center rounded-full border border-muted-foreground/30 text-muted-foreground transition-colors hover:border-green-500 hover:text-green-500"
          >
            <Check className="size-3" />
          </button>
        )}
      </div>
    </motion.div>
  );
}
