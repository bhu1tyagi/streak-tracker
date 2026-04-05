"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Achievement } from "@/types/database";

export type AchievementWithStatus = Achievement & {
  unlocked: boolean;
  unlocked_at?: string;
};

export async function getAchievements(
  userId: string
): Promise<AchievementWithStatus[]> {
  const supabase = await createClient();

  const { data: achievements, error: achError } = await supabase
    .from("achievements")
    .select("*")
    .order("category", { ascending: true })
    .order("criteria_value", { ascending: true });

  if (achError) throw achError;

  const { data: userAchievements, error: uaError } = await supabase
    .from("user_achievements")
    .select("achievement_id, unlocked_at")
    .eq("user_id", userId);

  if (uaError) throw uaError;

  const unlockedMap = new Map(
    (userAchievements ?? []).map((ua) => [ua.achievement_id, ua.unlocked_at])
  );

  return (achievements ?? []).map((ach) => ({
    ...ach,
    unlocked: unlockedMap.has(ach.id),
    unlocked_at: unlockedMap.get(ach.id),
  }));
}

export async function checkAndAwardAchievements(
  userId: string,
  context: { type: string }
): Promise<string[]> {
  const supabase = await createClient();
  const newlyUnlocked: string[] = [];

  // Get all achievements not yet unlocked by this user
  const { data: allAchievements } = await supabase
    .from("achievements")
    .select("*");

  const { data: userAchievements } = await supabase
    .from("user_achievements")
    .select("achievement_id")
    .eq("user_id", userId);

  const unlockedIds = new Set(
    (userAchievements ?? []).map((ua) => ua.achievement_id)
  );

  const unearnedAchievements = (allAchievements ?? []).filter(
    (ach) => !unlockedIds.has(ach.id)
  );

  for (const achievement of unearnedAchievements) {
    let currentValue = 0;

    try {
      switch (achievement.criteria_type) {
        case "streak_any": {
          if (context.type !== "habit_check_in" && context.type !== "all") continue;
          const { data } = await supabase
            .from("streaks")
            .select("current_streak")
            .eq("user_id", userId)
            .order("current_streak", { ascending: false })
            .limit(1)
            .single();
          currentValue = data?.current_streak ?? 0;
          break;
        }

        case "workouts_total": {
          if (context.type !== "workout" && context.type !== "all") continue;
          const { count } = await supabase
            .from("workouts")
            .select("id", { count: "exact", head: true })
            .eq("user_id", userId)
            .not("completed_at", "is", null);
          currentValue = count ?? 0;
          break;
        }

        case "meals_total": {
          if (context.type !== "meal" && context.type !== "all") continue;
          const { count } = await supabase
            .from("meals")
            .select("id", { count: "exact", head: true })
            .eq("user_id", userId);
          currentValue = count ?? 0;
          break;
        }

        case "water_logs_total": {
          if (context.type !== "hydration" && context.type !== "all") continue;
          const { count } = await supabase
            .from("hydration_logs")
            .select("id", { count: "exact", head: true })
            .eq("user_id", userId);
          currentValue = count ?? 0;
          break;
        }

        case "water_goal_met": {
          if (context.type !== "hydration" && context.type !== "all") continue;
          const { count } = await supabase
            .from("hydration_daily")
            .select("id", { count: "exact", head: true })
            .eq("user_id", userId)
            .eq("goal_met", true);
          currentValue = count ?? 0;
          break;
        }

        case "water_goal_streak": {
          if (context.type !== "hydration" && context.type !== "all") continue;
          const { data: days } = await supabase
            .from("hydration_daily")
            .select("log_date, goal_met")
            .eq("user_id", userId)
            .eq("goal_met", true)
            .order("log_date", { ascending: false })
            .limit(100);

          // Count consecutive days from today backwards
          let streak = 0;
          if (days && days.length > 0) {
            const today = new Date();
            let checkDate = new Date(today);
            const dateSet = new Set(days.map((d) => d.log_date));
            while (dateSet.has(checkDate.toISOString().split("T")[0])) {
              streak++;
              checkDate.setDate(checkDate.getDate() - 1);
            }
          }
          currentValue = streak;
          break;
        }

        case "profile_created": {
          if (context.type !== "profile" && context.type !== "all") continue;
          currentValue = 1;
          break;
        }

        case "prs_total": {
          if (context.type !== "workout" && context.type !== "all") continue;
          const { count } = await supabase
            .from("personal_records")
            .select("id", { count: "exact", head: true })
            .eq("user_id", userId);
          currentValue = count ?? 0;
          break;
        }

        case "level_reached": {
          if (context.type !== "xp" && context.type !== "all") continue;
          const { data: profile } = await supabase
            .from("profiles")
            .select("level")
            .eq("id", userId)
            .single();
          currentValue = profile?.level ?? 1;
          break;
        }

        default:
          continue;
      }

      if (currentValue >= achievement.criteria_value) {
        // Award the achievement
        const { error: insertError } = await supabase
          .from("user_achievements")
          .insert({
            user_id: userId,
            achievement_id: achievement.id,
          });

        if (!insertError) {
          // Award XP
          await supabase.rpc("award_xp", {
            p_user_id: userId,
            p_amount: achievement.xp_reward,
            p_source: "achievement",
            p_source_id: achievement.id,
            p_description: `Achievement unlocked: ${achievement.name}`,
          });

          newlyUnlocked.push(achievement.name);
        }
      }
    } catch {
      // Skip individual achievement check failures
      continue;
    }
  }

  if (newlyUnlocked.length > 0) {
    revalidatePath("/achievements");
    revalidatePath("/dashboard");
  }

  return newlyUnlocked;
}
