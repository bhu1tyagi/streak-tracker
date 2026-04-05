"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Habit, HabitWithStreak, HabitCategory, HabitFrequency } from "@/types/database";

export async function getHabits(userId: string): Promise<HabitWithStreak[]> {
  const supabase = await createClient();
  const today = new Date().toISOString().split("T")[0];

  const { data: habits, error } = await supabase
    .from("habits")
    .select("*, streak:streaks(*)")
    .eq("user_id", userId)
    .eq("is_archived", false)
    .order("sort_order", { ascending: true });

  if (error) throw error;

  // Check which habits have been checked in today
  const { data: todayCheckIns } = await supabase
    .from("habit_check_ins")
    .select("habit_id")
    .eq("user_id", userId)
    .eq("check_in_date", today);

  const checkedInIds = new Set(todayCheckIns?.map((c) => c.habit_id) ?? []);

  return (habits ?? []).map((h) => ({
    ...h,
    streak: Array.isArray(h.streak) ? h.streak[0] : h.streak,
    checked_in_today: checkedInIds.has(h.id),
  }));
}

export async function createHabit(data: {
  user_id: string;
  name: string;
  description?: string;
  category: HabitCategory;
  icon: string;
  color: string;
  frequency: HabitFrequency;
  custom_days?: number[];
  target_per_day?: number;
  unit?: string;
}): Promise<Habit> {
  const supabase = await createClient();
  const { data: habit, error } = await supabase
    .from("habits")
    .insert({
      user_id: data.user_id,
      name: data.name,
      description: data.description || null,
      category: data.category,
      icon: data.icon,
      color: data.color,
      frequency: data.frequency,
      custom_days: data.custom_days || null,
      target_per_day: data.target_per_day || 1,
      unit: data.unit || null,
    })
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/dashboard");
  revalidatePath("/habits");
  return habit;
}

export async function checkInHabit(
  habitId: string,
  userId: string,
  value: number = 1
): Promise<{ isNew: boolean; streak: number }> {
  const supabase = await createClient();
  const today = new Date().toISOString().split("T")[0];

  // Check if already checked in
  const { data: existing } = await supabase
    .from("habit_check_ins")
    .select("id")
    .eq("habit_id", habitId)
    .eq("check_in_date", today)
    .single();

  if (existing) {
    // Already checked in — fetch current streak
    const { data: streak } = await supabase
      .from("streaks")
      .select("current_streak")
      .eq("habit_id", habitId)
      .single();
    return { isNew: false, streak: streak?.current_streak ?? 0 };
  }

  // Insert check-in
  const { error } = await supabase.from("habit_check_ins").insert({
    habit_id: habitId,
    user_id: userId,
    check_in_date: today,
    value,
  });

  if (error) throw error;

  // Award XP
  await supabase.rpc("award_xp", {
    p_user_id: userId,
    p_amount: 10,
    p_source: "habit_check_in",
    p_source_id: habitId,
    p_description: "Daily habit check-in",
  });

  // Get updated streak (trigger should have recalculated it)
  const { data: streak } = await supabase
    .from("streaks")
    .select("current_streak")
    .eq("habit_id", habitId)
    .single();

  // Check if all habits are done today
  const { data: allHabits } = await supabase
    .from("habits")
    .select("id")
    .eq("user_id", userId)
    .eq("is_archived", false);

  const { data: todayCheckIns } = await supabase
    .from("habit_check_ins")
    .select("habit_id")
    .eq("user_id", userId)
    .eq("check_in_date", today);

  const allDone =
    allHabits &&
    todayCheckIns &&
    allHabits.length > 0 &&
    allHabits.every((h) => todayCheckIns.some((c) => c.habit_id === h.id));

  if (allDone) {
    await supabase.rpc("award_xp", {
      p_user_id: userId,
      p_amount: 25,
      p_source: "all_habits_done",
      p_description: "All habits completed today!",
    });
  }

  revalidatePath("/dashboard");
  revalidatePath("/habits");
  return { isNew: true, streak: streak?.current_streak ?? 1 };
}

export async function uncheckHabit(habitId: string, userId: string) {
  const supabase = await createClient();
  const today = new Date().toISOString().split("T")[0];

  await supabase
    .from("habit_check_ins")
    .delete()
    .eq("habit_id", habitId)
    .eq("check_in_date", today);

  revalidatePath("/dashboard");
  revalidatePath("/habits");
}

export async function deleteHabit(habitId: string) {
  const supabase = await createClient();
  await supabase.from("habits").delete().eq("id", habitId);
  revalidatePath("/dashboard");
  revalidatePath("/habits");
}

export async function getHabitCheckIns(habitId: string, days: number = 365) {
  const supabase = await createClient();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const { data, error } = await supabase
    .from("habit_check_ins")
    .select("check_in_date, value")
    .eq("habit_id", habitId)
    .gte("check_in_date", startDate.toISOString().split("T")[0])
    .order("check_in_date", { ascending: true });

  if (error) throw error;
  return data ?? [];
}
