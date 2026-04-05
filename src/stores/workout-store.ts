import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ActiveSet {
  id: string;
  weight: number | null;
  reps: number | null;
  rpe: number | null;
  isWarmup: boolean;
  isDropset: boolean;
  isFailure: boolean;
  isCompleted: boolean;
}

export interface ActiveExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  sets: ActiveSet[];
}

interface WorkoutState {
  isActive: boolean;
  workoutName: string;
  startedAt: string | null;
  exercises: ActiveExercise[];
  // Actions
  startWorkout: (name?: string) => void;
  addExercise: (exercise: {
    id: string;
    name: string;
    muscle_group: string;
  }) => void;
  removeExercise: (index: number) => void;
  addSet: (exerciseIndex: number) => void;
  updateSet: (
    exerciseIndex: number,
    setIndex: number,
    data: Partial<ActiveSet>
  ) => void;
  removeSet: (exerciseIndex: number, setIndex: number) => void;
  completeSet: (exerciseIndex: number, setIndex: number) => void;
  setWorkoutName: (name: string) => void;
  discardWorkout: () => void;
  getPayload: (userId: string) => {
    user_id: string;
    name: string;
    started_at: string;
    completed_at: string;
    exercises: {
      exercise_id: string;
      sets: {
        set_number: number;
        weight_kg: number | null;
        reps: number | null;
        rpe: number | null;
        is_warmup: boolean;
        is_dropset: boolean;
        is_failure: boolean;
      }[];
    }[];
  };
}

function createEmptySet(): ActiveSet {
  return {
    id: crypto.randomUUID(),
    weight: null,
    reps: null,
    rpe: null,
    isWarmup: false,
    isDropset: false,
    isFailure: false,
    isCompleted: false,
  };
}

const initialState = {
  isActive: false,
  workoutName: "",
  startedAt: null as string | null,
  exercises: [] as ActiveExercise[],
};

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      ...initialState,

      startWorkout: (name?: string) => {
        set({
          isActive: true,
          workoutName: name || "Workout",
          startedAt: new Date().toISOString(),
          exercises: [],
        });
      },

      addExercise: (exercise) => {
        const newExercise: ActiveExercise = {
          id: crypto.randomUUID(),
          exerciseId: exercise.id,
          exerciseName: exercise.name,
          muscleGroup: exercise.muscle_group,
          sets: [createEmptySet()],
        };
        set((state) => ({
          exercises: [...state.exercises, newExercise],
        }));
      },

      removeExercise: (index) => {
        set((state) => ({
          exercises: state.exercises.filter((_, i) => i !== index),
        }));
      },

      addSet: (exerciseIndex) => {
        set((state) => {
          const exercises = [...state.exercises];
          const exercise = { ...exercises[exerciseIndex] };
          const lastSet = exercise.sets[exercise.sets.length - 1];

          // Pre-fill from previous set
          const newSet: ActiveSet = {
            ...createEmptySet(),
            weight: lastSet?.weight ?? null,
            reps: lastSet?.reps ?? null,
          };

          exercise.sets = [...exercise.sets, newSet];
          exercises[exerciseIndex] = exercise;
          return { exercises };
        });
      },

      updateSet: (exerciseIndex, setIndex, data) => {
        set((state) => {
          const exercises = [...state.exercises];
          const exercise = { ...exercises[exerciseIndex] };
          const sets = [...exercise.sets];
          sets[setIndex] = { ...sets[setIndex], ...data };
          exercise.sets = sets;
          exercises[exerciseIndex] = exercise;
          return { exercises };
        });
      },

      removeSet: (exerciseIndex, setIndex) => {
        set((state) => {
          const exercises = [...state.exercises];
          const exercise = { ...exercises[exerciseIndex] };
          exercise.sets = exercise.sets.filter((_, i) => i !== setIndex);
          exercises[exerciseIndex] = exercise;
          return { exercises };
        });
      },

      completeSet: (exerciseIndex, setIndex) => {
        set((state) => {
          const exercises = [...state.exercises];
          const exercise = { ...exercises[exerciseIndex] };
          const sets = [...exercise.sets];
          sets[setIndex] = {
            ...sets[setIndex],
            isCompleted: !sets[setIndex].isCompleted,
          };
          exercise.sets = sets;
          exercises[exerciseIndex] = exercise;
          return { exercises };
        });
      },

      setWorkoutName: (name) => {
        set({ workoutName: name });
      },

      discardWorkout: () => {
        set(initialState);
      },

      getPayload: (userId: string) => {
        const state = get();
        return {
          user_id: userId,
          name: state.workoutName || "Workout",
          started_at: state.startedAt || new Date().toISOString(),
          completed_at: new Date().toISOString(),
          exercises: state.exercises
            .filter((ex) => ex.sets.some((s) => s.isCompleted))
            .map((ex) => ({
              exercise_id: ex.exerciseId,
              sets: ex.sets
                .filter((s) => s.isCompleted)
                .map((s, i) => ({
                  set_number: i + 1,
                  weight_kg: s.weight,
                  reps: s.reps,
                  rpe: s.rpe,
                  is_warmup: s.isWarmup,
                  is_dropset: s.isDropset,
                  is_failure: s.isFailure,
                })),
            }))
            .filter((ex) => ex.sets.length > 0),
        };
      },
    }),
    {
      name: "streak-tracker-workout",
      partialize: (state) => ({
        isActive: state.isActive,
        workoutName: state.workoutName,
        startedAt: state.startedAt,
        exercises: state.exercises,
      }),
    }
  )
);
