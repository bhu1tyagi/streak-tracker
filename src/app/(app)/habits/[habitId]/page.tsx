import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Flame, Trophy, CalendarDays } from "lucide-react";

import { getHabits, getHabitCheckIns } from "@/actions/habits";
import { PROFILE_COOKIE_NAME, HABIT_CATEGORY_CONFIG } from "@/lib/constants";
import { PageHeader } from "@/components/shared/page-header";
import { StreakCalendar } from "@/components/streak/streak-calendar";
import { CheckInButton } from "@/components/streak/check-in-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DeleteHabitButton } from "./delete-habit-button";

interface HabitDetailPageProps {
  params: Promise<{ habitId: string }>;
}

export default async function HabitDetailPage({ params }: HabitDetailPageProps) {
  const { habitId } = await params;
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;

  if (!profileId) {
    redirect("/");
  }

  const habits = await getHabits(profileId);
  const habit = habits.find((h) => h.id === habitId);

  if (!habit) {
    notFound();
  }

  const checkIns = await getHabitCheckIns(habitId);
  const categoryConfig = HABIT_CATEGORY_CONFIG[habit.category];
  const currentStreak = habit.streak?.current_streak ?? 0;
  const longestStreak = habit.streak?.longest_streak ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" render={<Link href="/habits" />}>
          <ArrowLeft className="size-4" />
        </Button>
        <PageHeader
          title={habit.name}
          description={habit.description ?? undefined}
          action={
            <div className="flex items-center gap-2">
              <CheckInButton
                habitId={habit.id}
                userId={profileId}
                checkedIn={habit.checked_in_today ?? false}
              />
              <DeleteHabitButton habitId={habit.id} habitName={habit.name} />
            </div>
          }
        />
      </div>

      {/* Category badge */}
      <div className="flex items-center gap-2">
        <Badge
          variant="secondary"
          style={{
            backgroundColor: `${categoryConfig?.color ?? "#8b5cf6"}15`,
            color: categoryConfig?.color ?? "#8b5cf6",
          }}
        >
          {categoryConfig?.label ?? habit.category}
        </Badge>
        <Badge variant="outline">{habit.frequency}</Badge>
        {habit.unit && (
          <Badge variant="outline">
            {habit.target_per_day} {habit.unit}/day
          </Badge>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-4">
            <Flame className="size-6 text-orange-500" />
            <div className="text-center">
              <p className="text-2xl font-bold">{currentStreak}</p>
              <p className="text-xs text-muted-foreground">Current Streak</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-4">
            <Trophy className="size-6 text-yellow-500" />
            <div className="text-center">
              <p className="text-2xl font-bold">{longestStreak}</p>
              <p className="text-xs text-muted-foreground">Longest Streak</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-4">
            <CalendarDays className="size-6 text-blue-500" />
            <div className="text-center">
              <p className="text-2xl font-bold">{checkIns.length}</p>
              <p className="text-xs text-muted-foreground">Total Check-ins</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Full year heatmap */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Heatmap</CardTitle>
        </CardHeader>
        <CardContent>
          <StreakCalendar checkIns={checkIns} color={habit.color} />
        </CardContent>
      </Card>
    </div>
  );
}
