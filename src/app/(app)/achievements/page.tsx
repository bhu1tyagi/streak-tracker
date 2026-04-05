import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { getProfile } from "@/actions/profiles";
import { getAchievements } from "@/actions/achievements";
import { PageHeader } from "@/components/shared/page-header";
import { XPProgressBar } from "@/components/achievements/xp-progress-bar";
import { BadgeGrid } from "@/components/achievements/badge-grid";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { levelFromXP } from "@/lib/xp";

export default async function AchievementsPage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;
  if (!profileId) redirect("/");

  const profile = await getProfile(profileId);
  if (!profile) redirect("/");

  const achievements = await getAchievements(profileId);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const { level } = levelFromXP(profile.total_xp);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Achievements"
        description="Track your progress and unlock badges"
      />

      {/* XP & Level */}
      <Card>
        <CardContent className="py-6">
          <XPProgressBar totalXp={profile.total_xp} />
        </CardContent>
      </Card>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total XP", value: profile.total_xp.toLocaleString() },
          { label: "Level", value: level.toString() },
          {
            label: "Badges",
            value: `${unlockedCount} / ${achievements.length}`,
          },
        ].map((stat) => (
          <Card key={stat.label} size="sm">
            <CardContent className="py-3 text-center">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-lg font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Badge Grid */}
      <Card>
        <CardHeader>
          <CardTitle>All Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          <BadgeGrid achievements={achievements} />
        </CardContent>
      </Card>
    </div>
  );
}
