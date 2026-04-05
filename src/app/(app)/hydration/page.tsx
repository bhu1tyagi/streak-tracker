import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { PROFILE_COOKIE_NAME, ML_PER_GLASS } from "@/lib/constants";
import { getProfile } from "@/actions/profiles";
import { getDailyHydration, getHydrationHistory } from "@/actions/hydration";
import { PageHeader } from "@/components/shared/page-header";
import { WaterGlass } from "@/components/hydration/water-glass";
import { AddWaterButton } from "@/components/hydration/add-water-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HydrationWeeklyChart } from "./hydration-weekly-chart";

export default async function HydrationPage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;
  if (!profileId) redirect("/");

  const profile = await getProfile(profileId);
  if (!profile) redirect("/");

  const dailyGoal = profile.daily_water_goal_ml;

  const [dailyHydration, history] = await Promise.all([
    getDailyHydration(profileId),
    getHydrationHistory(profileId, 7),
  ]);

  const currentMl = dailyHydration?.total_ml ?? 0;
  const goalMet = dailyHydration?.goal_met ?? false;
  const glassesConsumed = Math.floor(currentMl / ML_PER_GLASS);

  const totalDays = history.length;
  const daysGoalMet = history.filter((d) => d.goal_met).length;
  const avgGlasses =
    totalDays > 0
      ? Math.round(
          history.reduce((s, d) => s + d.total_ml, 0) / totalDays / ML_PER_GLASS
        )
      : 0;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Hydration"
        description="Stay hydrated throughout the day"
      />

      <Card>
        <CardContent className="flex flex-col items-center gap-6 py-8">
          <WaterGlass current={currentMl} goal={dailyGoal} />

          {goalMet && (
            <div className="rounded-full bg-success/10 px-4 py-1.5 text-sm font-medium text-success">
              Daily goal reached!
            </div>
          )}

          <AddWaterButton userId={profileId} currentMl={currentMl} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Today", value: `${glassesConsumed} glasses` },
          { label: "Avg (7d)", value: `${avgGlasses} glasses` },
          { label: "Goal Streak", value: `${daysGoalMet}/${totalDays} days` },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="py-3 text-center">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-sm font-semibold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Last 7 Days</CardTitle>
        </CardHeader>
        <CardContent>
          <HydrationWeeklyChart
            data={history.map((d) => ({
              date: d.log_date,
              amount: d.total_ml,
              goal: d.goal_ml,
            }))}
          />
        </CardContent>
      </Card>
    </div>
  );
}
