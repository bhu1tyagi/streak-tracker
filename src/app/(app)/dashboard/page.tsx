import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getHabits } from "@/actions/habits";
import { getProfile } from "@/actions/profiles";
import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { PageHeader } from "@/components/shared/page-header";
import { XPLevelCard } from "@/components/dashboard/xp-level-card";
import { StreakSummary } from "@/components/dashboard/streak-summary";
import { DailyOverview } from "@/components/dashboard/daily-overview";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;

  if (!profileId) {
    redirect("/");
  }

  const profile = await getProfile(profileId);

  if (!profile) {
    redirect("/");
  }

  const habits = await getHabits(profileId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={`Welcome back, ${profile.display_name}`}
      />

      <XPLevelCard totalXp={profile.total_xp} />

      <StreakSummary habits={habits} />

      <DailyOverview habits={habits} userId={profileId} />
    </div>
  );
}
