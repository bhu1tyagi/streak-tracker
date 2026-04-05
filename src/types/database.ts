export type HabitCategory = "gym" | "work" | "diet" | "hydration" | "skin_care" | "custom";
export type HabitFrequency = "daily" | "weekdays" | "weekends" | "custom";
export type TodoPriority = "low" | "medium" | "high" | "urgent";
export type TodoStatus = "pending" | "in_progress" | "completed" | "cancelled";
export type MuscleGroup =
  | "chest" | "back" | "shoulders" | "biceps" | "triceps" | "forearms"
  | "quadriceps" | "hamstrings" | "glutes" | "calves" | "abs" | "cardio" | "full_body" | "other";
export type ExerciseType = "barbell" | "dumbbell" | "machine" | "cable" | "bodyweight" | "cardio" | "other";
export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export type AchievementCategory = "streak" | "gym" | "diet" | "hydration" | "social" | "general";
export type AchievementRarity = "common" | "uncommon" | "rare" | "epic" | "legendary";

export interface Profile {
  id: string;
  name: string;
  display_name: string;
  avatar_emoji: string;
  avatar_color: string;
  level: number;
  total_xp: number;
  daily_water_goal_ml: number;
  daily_calorie_goal: number | null;
  daily_protein_goal_g: number | null;
  daily_carbs_goal_g: number | null;
  daily_fat_goal_g: number | null;
  created_at: string;
  updated_at: string;
}

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  category: HabitCategory;
  icon: string;
  color: string;
  frequency: HabitFrequency;
  custom_days: number[] | null;
  target_per_day: number;
  unit: string | null;
  is_archived: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface HabitCheckIn {
  id: string;
  habit_id: string;
  user_id: string;
  check_in_date: string;
  value: number;
  notes: string | null;
  created_at: string;
}

export interface Streak {
  id: string;
  habit_id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_check_in_date: string | null;
  streak_start_date: string | null;
  updated_at: string;
}

export interface Todo {
  id: string;
  user_id: string;
  habit_id: string | null;
  title: string;
  description: string | null;
  priority: TodoPriority;
  status: TodoStatus;
  due_date: string | null;
  completed_at: string | null;
  sort_order: number;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface Exercise {
  id: string;
  user_id: string | null;
  name: string;
  muscle_group: MuscleGroup;
  secondary_muscles: MuscleGroup[];
  exercise_type: ExerciseType;
  instructions: string | null;
  is_global: boolean;
  created_at: string;
}

export interface Workout {
  id: string;
  user_id: string;
  name: string | null;
  started_at: string;
  completed_at: string | null;
  duration_minutes: number | null;
  total_volume_kg: number;
  notes: string | null;
  created_at: string;
}

export interface WorkoutExercise {
  id: string;
  workout_id: string;
  exercise_id: string;
  sort_order: number;
  notes: string | null;
  created_at: string;
  exercise?: Exercise;
}

export interface ExerciseSet {
  id: string;
  workout_exercise_id: string;
  set_number: number;
  weight_kg: number | null;
  reps: number | null;
  duration_seconds: number | null;
  rpe: number | null;
  is_warmup: boolean;
  is_dropset: boolean;
  is_failure: boolean;
  created_at: string;
}

export interface PersonalRecord {
  id: string;
  user_id: string;
  exercise_id: string;
  record_type: "max_weight" | "max_reps" | "max_volume" | "estimated_1rm";
  value: number;
  achieved_at: string;
}

export interface Food {
  id: string;
  user_id: string | null;
  name: string;
  brand: string | null;
  serving_size_g: number;
  serving_unit: string;
  calories_per_serving: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number | null;
  is_global: boolean;
  created_at: string;
}

export interface Meal {
  id: string;
  user_id: string;
  meal_type: MealType;
  meal_date: string;
  notes: string | null;
  created_at: string;
  meal_items?: MealItem[];
}

export interface MealItem {
  id: string;
  meal_id: string;
  food_id: string | null;
  custom_name: string | null;
  servings: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  created_at: string;
}

export interface WeightLog {
  id: string;
  user_id: string;
  weight_kg: number;
  body_fat_pct: number | null;
  log_date: string;
  notes: string | null;
  created_at: string;
}

export interface HydrationLog {
  id: string;
  user_id: string;
  amount_ml: number;
  log_date: string;
  logged_at: string;
  created_at: string;
}

export interface HydrationDaily {
  id: string;
  user_id: string;
  log_date: string;
  total_ml: number;
  goal_ml: number;
  goal_met: boolean;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  xp_reward: number;
  criteria_type: string;
  criteria_value: number;
  is_hidden: boolean;
  created_at: string;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
  achievement?: Achievement;
}

export interface XPEvent {
  id: string;
  user_id: string;
  amount: number;
  source: string;
  source_id: string | null;
  description: string | null;
  created_at: string;
}

export interface HabitWithStreak extends Habit {
  streak?: Streak;
  checked_in_today?: boolean;
}
