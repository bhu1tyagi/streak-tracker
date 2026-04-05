import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, ListChecks } from "lucide-react";

import { getHabits, getHabitCheckIns } from "@/actions/habits";
import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { StreakCard } from "@/components/streak/streak-card";
import { StreakCalendar } from "@/components/streak/streak-calendar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NewHabitDialog } from "./new-habit-dialog";

export default async function HabitsPage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;

  if (!profileId) {
    redirect("/");
  }

  const habits = await getHabits(profileId);

  // Fetch check-ins for the first habit to show a calendar preview
  const firstHabitCheckIns =
    habits.length > 0 ? await getHabitCheckIns(habits[0].id) : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Habits"
        description="Track your daily habits and build streaks"
        action={<NewHabitDialog userId={profileId} />}
      />

      {habits.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No habits yet"
          description="Create your first habit to start tracking your daily progress and building streaks."
          action={{ label: "Create Habit", href: "#" }}
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {habits.map((habit) => (
              <Link key={habit.id} href={`/habits/${habit.id}`}>
                <StreakCard habit={habit} userId={profileId} />
              </Link>
            ))}
          </div>

          {/* Calendar preview for the first habit */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span>{habits[0].icon}</span>
                <span>{habits[0].name} - Activity</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <StreakCalendar
                checkIns={firstHabitCheckIns}
                color={habits[0].color}
              />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
