"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type {
  Exercise,
  Workout,
  WorkoutExercise,
  ExerciseSet,
  PersonalRecord,
  MuscleGroup,
  ExerciseType,
} from "@/types/database";

export async function getExercises(userId: string): Promise<Exercise[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("exercises")
    .select("*")
    .or(`is_global.eq.true,user_id.eq.${userId}`)
    .order("muscle_group", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getWorkouts(
  userId: string,
  limit: number = 20
): Promise<(Workout & { exercise_count: number })[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("workouts")
    .select("*, workout_exercises(id)")
    .eq("user_id", userId)
    .order("started_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data ?? []).map((w) => ({
    ...w,
    workout_exercises: undefined,
    exercise_count: Array.isArray(w.workout_exercises)
      ? w.workout_exercises.length
      : 0,
  })) as (Workout & { exercise_count: number })[];
}

export async function getWorkout(
  workoutId: string
): Promise<
  | (Workout & {
      workout_exercises: (WorkoutExercise & {
        exercise: Exercise;
        exercise_sets: ExerciseSet[];
      })[];
    })
  | null
> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("workouts")
    .select(
      "*, workout_exercises(*, exercise:exercises(*), exercise_sets(*))"
    )
    .eq("id", workoutId)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }

  // Sort workout_exercises by sort_order, and sets by set_number
  if (data?.workout_exercises) {
    data.workout_exercises.sort(
      (a: WorkoutExercise, b: WorkoutExercise) => a.sort_order - b.sort_order
    );
    for (const we of data.workout_exercises) {
      if ((we as any).exercise_sets) {
        (we as any).exercise_sets.sort(
          (a: ExerciseSet, b: ExerciseSet) => a.set_number - b.set_number
        );
      }
    }
  }

  return data as any;
}

export async function saveWorkout(data: {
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
}): Promise<Workout> {
  const supabase = await createClient();

  // Calculate duration
  const start = new Date(data.started_at);
  const end = new Date(data.completed_at);
  const durationMinutes = Math.round(
    (end.getTime() - start.getTime()) / 60000
  );

  // Calculate total volume
  let totalVolumeKg = 0;
  for (const exercise of data.exercises) {
    for (const set of exercise.sets) {
      if (set.weight_kg && set.reps && !set.is_warmup) {
        totalVolumeKg += set.weight_kg * set.reps;
      }
    }
  }

  // Insert workout
  const { data: workout, error: workoutError } = await supabase
    .from("workouts")
    .insert({
      user_id: data.user_id,
      name: data.name || "Workout",
      started_at: data.started_at,
      completed_at: data.completed_at,
      duration_minutes: durationMinutes,
      total_volume_kg: totalVolumeKg,
    })
    .select()
    .single();

  if (workoutError) throw workoutError;

  // Insert workout_exercises and their sets
  for (let i = 0; i < data.exercises.length; i++) {
    const ex = data.exercises[i];

    const { data: workoutExercise, error: weError } = await supabase
      .from("workout_exercises")
      .insert({
        workout_id: workout.id,
        exercise_id: ex.exercise_id,
        sort_order: i,
      })
      .select()
      .single();

    if (weError) throw weError;

    if (ex.sets.length > 0) {
      const setsToInsert = ex.sets.map((s) => ({
        workout_exercise_id: workoutExercise.id,
        set_number: s.set_number,
        weight_kg: s.weight_kg,
        reps: s.reps,
        rpe: s.rpe,
        is_warmup: s.is_warmup,
        is_dropset: s.is_dropset,
        is_failure: s.is_failure,
      }));

      const { error: setsError } = await supabase
        .from("exercise_sets")
        .insert(setsToInsert);

      if (setsError) throw setsError;
    }
  }

  // Award XP
  await supabase.rpc("award_xp", {
    p_user_id: data.user_id,
    p_amount: 20,
    p_source: "workout_completed",
    p_source_id: workout.id,
    p_description: "Completed a workout",
  });

  revalidatePath("/gym");
  revalidatePath("/dashboard");
  return workout;
}

export async function addCustomExercise(
  userId: string,
  data: {
    name: string;
    muscle_group: MuscleGroup;
    secondary_muscles?: MuscleGroup[];
    exercise_type: ExerciseType;
    instructions?: string;
  }
): Promise<Exercise> {
  const supabase = await createClient();

  const { data: exercise, error } = await supabase
    .from("exercises")
    .insert({
      user_id: userId,
      name: data.name,
      muscle_group: data.muscle_group,
      secondary_muscles: data.secondary_muscles ?? [],
      exercise_type: data.exercise_type,
      instructions: data.instructions ?? null,
      is_global: false,
    })
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/gym");
  revalidatePath("/gym/exercises");
  return exercise;
}

export async function getExerciseHistory(
  exerciseId: string,
  userId: string
): Promise<
  {
    date: string;
    maxWeight: number;
    maxReps: number;
    totalVolume: number;
    estimated1RM: number;
  }[]
> {
  const supabase = await createClient();

  // Get all sets for this exercise across all workouts for this user
  const { data, error } = await supabase
    .from("exercise_sets")
    .select(
      "*, workout_exercise:workout_exercises!inner(*, workout:workouts!inner(*))"
    )
    .eq("workout_exercise.exercise_id", exerciseId)
    .eq("workout_exercise.workout.user_id", userId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  if (!data || data.length === 0) return [];

  // Group by workout date
  const grouped = new Map<
    string,
    { weight: number; reps: number; volume: number; e1rm: number }
  >();

  for (const set of data) {
    const workout = (set as any).workout_exercise?.workout;
    if (!workout) continue;

    const date = new Date(workout.started_at).toISOString().split("T")[0];
    const existing = grouped.get(date) || {
      weight: 0,
      reps: 0,
      volume: 0,
      e1rm: 0,
    };

    const w = set.weight_kg ?? 0;
    const r = set.reps ?? 0;

    if (w > existing.weight) existing.weight = w;
    if (r > existing.reps) existing.reps = r;
    if (!set.is_warmup) {
      existing.volume += w * r;
    }

    // Epley formula: weight * (1 + reps/30)
    if (w > 0 && r > 0) {
      const e1rm = w * (1 + r / 30);
      if (e1rm > existing.e1rm) existing.e1rm = e1rm;
    }

    grouped.set(date, existing);
  }

  // Convert to sorted array
  return Array.from(grouped.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, vals]) => ({
      date,
      maxWeight: vals.weight,
      maxReps: vals.reps,
      totalVolume: vals.volume,
      estimated1RM: Math.round(vals.e1rm * 10) / 10,
    }));
}

export async function getPersonalRecords(
  userId: string
): Promise<(PersonalRecord & { exercise_name: string })[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("personal_records")
    .select("*, exercise:exercises(name)")
    .eq("user_id", userId)
    .order("achieved_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map((pr) => ({
    ...pr,
    exercise_name: (pr as any).exercise?.name ?? "Unknown",
    exercise: undefined,
  })) as (PersonalRecord & { exercise_name: string })[];
}
