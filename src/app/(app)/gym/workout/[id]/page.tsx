import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { ArrowLeft, Clock, Weight, Dumbbell } from "lucide-react";

import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { getWorkout } from "@/actions/gym";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface WorkoutDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function WorkoutDetailPage({
  params,
}: WorkoutDetailPageProps) {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;

  if (!profileId) {
    redirect("/");
  }

  const { id } = await params;
  const workout = await getWorkout(id);

  if (!workout) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Back button */}
      <Button variant="ghost" size="sm" render={<Link href="/gym" />}>
        <ArrowLeft className="mr-1 size-3.5" />
        Back to Gym
      </Button>

      <PageHeader
        title={workout.name || "Workout"}
        description={format(
          new Date(workout.started_at),
          "EEEE, MMMM d, yyyy 'at' h:mm a"
        )}
      />

      {/* Workout summary */}
      <div className="flex flex-wrap items-center gap-2">
        {workout.duration_minutes != null && (
          <Badge variant="secondary">
            <Clock className="mr-1 size-3" />
            {workout.duration_minutes} min
          </Badge>
        )}
        <Badge variant="secondary">
          <Dumbbell className="mr-1 size-3" />
          {workout.workout_exercises.length} exercise
          {workout.workout_exercises.length !== 1 ? "s" : ""}
        </Badge>
        {workout.total_volume_kg > 0 && (
          <Badge variant="secondary">
            <Weight className="mr-1 size-3" />
            {workout.total_volume_kg >= 1000
              ? `${(workout.total_volume_kg / 1000).toFixed(1)}t`
              : `${Math.round(workout.total_volume_kg)}kg`}
          </Badge>
        )}
      </div>

      {/* Exercises */}
      <div className="space-y-4">
        {workout.workout_exercises.map((we) => (
          <Card key={we.id}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CardTitle>{we.exercise?.name ?? "Exercise"}</CardTitle>
                {we.exercise && (
                  <Badge variant="secondary" className="capitalize">
                    {we.exercise.muscle_group.replace("_", " ")}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-0.5">
                {/* Table header */}
                <div className="grid grid-cols-[2.5rem_1fr_1fr_3rem_auto] items-center gap-2 px-2 text-xs font-medium text-muted-foreground">
                  <span>Set</span>
                  <span>Weight</span>
                  <span>Reps</span>
                  <span>RPE</span>
                  <span>Flags</span>
                </div>

                {/* Set rows */}
                {(we as any).exercise_sets?.map(
                  (set: any, i: number) => (
                    <div
                      key={set.id}
                      className="grid grid-cols-[2.5rem_1fr_1fr_3rem_auto] items-center gap-2 rounded-md px-2 py-1.5 text-sm odd:bg-muted/30"
                    >
                      <span className="text-center text-xs font-medium text-muted-foreground">
                        {set.is_warmup ? "W" : i + 1}
                      </span>
                      <span className="tabular-nums">
                        {set.weight_kg != null ? `${set.weight_kg} kg` : "-"}
                      </span>
                      <span className="tabular-nums">
                        {set.reps ?? "-"}
                      </span>
                      <span className="tabular-nums text-xs text-muted-foreground">
                        {set.rpe ?? "-"}
                      </span>
                      <div className="flex gap-1">
                        {set.is_warmup && (
                          <span className="rounded bg-yellow-500/20 px-1.5 py-0.5 text-[10px] font-medium text-yellow-600">
                            Warmup
                          </span>
                        )}
                        {set.is_dropset && (
                          <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-medium text-blue-600">
                            Drop
                          </span>
                        )}
                        {set.is_failure && (
                          <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-medium text-red-600">
                            Failure
                          </span>
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
