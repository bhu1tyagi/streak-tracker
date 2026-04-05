import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { getProfile, getProfiles } from "@/actions/profiles";
import { PageHeader } from "@/components/shared/page-header";
import { createClient } from "@/lib/supabase/server";
import { levelFromXP } from "@/lib/xp";
import { LeaderboardCards } from "./leaderboard-cards";

interface PlayerStats {
  profile: {
    id: string;
    display_name: string;
    avatar_emoji: string;
    avatar_color: string;
    total_xp: number;
  };
  level: number;
  totalCheckIns: number;
  bestStreak: number;
  totalWorkouts: number;
}

export default async function LeaderboardPage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;
  if (!profileId) redirect("/");

  const profile = await getProfile(profileId);
  if (!profile) redirect("/");

  const profiles = await getProfiles();
  const supabase = await createClient();

  const playerStats: PlayerStats[] = await Promise.all(
    profiles.map(async (p) => {
      // Total check-ins
      const { count: checkInsCount } = await supabase
        .from("habit_check_ins")
        .select("id", { count: "exact", head: true })
        .eq("user_id", p.id);

      // Best current streak
      const { data: streakData } = await supabase
        .from("streaks")
        .select("current_streak")
        .eq("user_id", p.id)
        .order("current_streak", { ascending: false })
        .limit(1)
        .single();

      // Total workouts
      const { count: workoutsCount } = await supabase
        .from("workouts")
        .select("id", { count: "exact", head: true })
        .eq("user_id", p.id)
        .not("completed_at", "is", null);

      const { level } = levelFromXP(p.total_xp);

      return {
        profile: {
          id: p.id,
          display_name: p.display_name,
          avatar_emoji: p.avatar_emoji,
          avatar_color: p.avatar_color,
          total_xp: p.total_xp,
        },
        level,
        totalCheckIns: checkInsCount ?? 0,
        bestStreak: streakData?.current_streak ?? 0,
        totalWorkouts: workoutsCount ?? 0,
      };
    })
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Leaderboard"
        description="See how you stack up"
      />

      <LeaderboardCards
        players={playerStats}
        currentUserId={profileId}
      />
    </div>
  );
}
