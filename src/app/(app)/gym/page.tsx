import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Dumbbell, Plus, Trophy, Flame, Weight } from "lucide-react";

import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { getWorkouts, getPersonalRecords } from "@/actions/gym";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WorkoutCard } from "@/components/gym/workout-card";

export default async function GymPage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;

  if (!profileId) {
    redirect("/");
  }

  const [workouts, personalRecords] = await Promise.all([
    getWorkouts(profileId, 10),
    getPersonalRecords(profileId),
  ]);

  // Calculate stats for this week
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const thisWeekWorkouts = workouts.filter(
    (w) => new Date(w.started_at) >= startOfWeek
  );
  const weeklyVolume = thisWeekWorkouts.reduce(
    (sum, w) => sum + w.total_volume_kg,
    0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gym"
        description="Track your workouts and progress"
        action={
          <Button render={<Link href="/gym/workout/new" />}>
            <Plus className="mr-1.5 size-4" />
            Start Workout
          </Button>
        }
      />

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <Card size="sm">
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-orange-500/10">
                <Flame className="size-4 text-orange-500" />
              </div>
              <div>
                <p className="text-lg font-bold tabular-nums">
                  {thisWeekWorkouts.length}
                </p>
                <p className="text-xs text-muted-foreground">This week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card size="sm">
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10">
                <Weight className="size-4 text-blue-500" />
              </div>
              <div>
                <p className="text-lg font-bold tabular-nums">
                  {weeklyVolume >= 1000
                    ? `${(weeklyVolume / 1000).toFixed(1)}t`
                    : `${Math.round(weeklyVolume)}kg`}
                </p>
                <p className="text-xs text-muted-foreground">Volume</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card size="sm">
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-yellow-500/10">
                <Trophy className="size-4 text-yellow-500" />
              </div>
              <div>
                <p className="text-lg font-bold tabular-nums">
                  {personalRecords.length}
                </p>
                <p className="text-xs text-muted-foreground">PRs</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent workouts */}
      {workouts.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            Recent Workouts
          </h2>
          <div className="space-y-3">
            {workouts.map((workout) => (
              <WorkoutCard key={workout.id} workout={workout} />
            ))}
          </div>
        </div>
      ) : (
        <EmptyState
          icon={Dumbbell}
          title="No workouts yet"
          description="Start your first workout to track your progress and build strength."
          action={{
            label: "Start Workout",
            href: "/gym/workout/new",
          }}
        />
      )}
    </div>
  );
}
