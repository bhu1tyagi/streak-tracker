"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { HydrationDaily, HydrationLog } from "@/types/database";

export async function logWater(
  userId: string,
  amount_ml: number
): Promise<HydrationLog> {
  const supabase = await createClient();
  const today = new Date().toISOString().split("T")[0];

  // Insert hydration log
  const { data: log, error: logError } = await supabase
    .from("hydration_logs")
    .insert({
      user_id: userId,
      amount_ml,
      log_date: today,
      logged_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (logError) throw logError;

  // Get or create daily record
  const { data: daily } = await supabase
    .from("hydration_daily")
    .select("*")
    .eq("user_id", userId)
    .eq("log_date", today)
    .single();

  // Fetch profile for goal
  const { data: profile } = await supabase
    .from("profiles")
    .select("daily_water_goal_ml")
    .eq("id", userId)
    .single();

  const goalMl = profile?.daily_water_goal_ml ?? 3000;
  const newTotal = (daily?.total_ml ?? 0) + amount_ml;
  const goalMet = newTotal >= goalMl;

  if (daily) {
    await supabase
      .from("hydration_daily")
      .update({
        total_ml: newTotal,
        goal_ml: goalMl,
        goal_met: goalMet,
      })
      .eq("id", daily.id);

    // Award XP if goal just met (was not met before this log)
    if (goalMet && !daily.goal_met) {
      await supabase.rpc("award_xp", {
        p_user_id: userId,
        p_amount: 10,
        p_source: "water_goal",
        p_description: "Daily hydration goal met!",
      });
    }
  } else {
    await supabase.from("hydration_daily").insert({
      user_id: userId,
      log_date: today,
      total_ml: newTotal,
      goal_ml: goalMl,
      goal_met: goalMet,
    });

    if (goalMet) {
      await supabase.rpc("award_xp", {
        p_user_id: userId,
        p_amount: 10,
        p_source: "water_goal",
        p_description: "Daily hydration goal met!",
      });
    }
  }

  revalidatePath("/hydration");
  return log;
}

export async function removeWater(
  userId: string,
  amount_ml: number
): Promise<void> {
  const supabase = await createClient();
  const today = new Date().toISOString().split("T")[0];

  const { data: daily } = await supabase
    .from("hydration_daily")
    .select("*")
    .eq("user_id", userId)
    .eq("log_date", today)
    .single();

  if (!daily || daily.total_ml <= 0) return;

  const newTotal = Math.max(0, daily.total_ml - amount_ml);

  await supabase
    .from("hydration_daily")
    .update({
      total_ml: newTotal,
      goal_met: newTotal >= daily.goal_ml,
    })
    .eq("id", daily.id);

  revalidatePath("/hydration");
}

export async function getDailyHydration(
  userId: string,
  date?: string
): Promise<HydrationDaily | null> {
  const supabase = await createClient();
  const targetDate = date ?? new Date().toISOString().split("T")[0];

  const { data, error } = await supabase
    .from("hydration_daily")
    .select("*")
    .eq("user_id", userId)
    .eq("log_date", targetDate)
    .single();

  if (error) return null;
  return data;
}

export async function getHydrationHistory(
  userId: string,
  days: number = 7
): Promise<HydrationDaily[]> {
  const supabase = await createClient();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const { data, error } = await supabase
    .from("hydration_daily")
    .select("*")
    .eq("user_id", userId)
    .gte("log_date", startDate.toISOString().split("T")[0])
    .order("log_date", { ascending: true });

  if (error) throw error;
  return data ?? [];
}
