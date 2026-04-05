"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Clock, Dumbbell, Weight } from "lucide-react";
import type { Workout } from "@/types/database";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface WorkoutCardProps {
  workout: Workout & { exercise_count: number };
}

function formatVolume(kg: number): string {
  if (kg >= 1000) {
    return `${(kg / 1000).toFixed(1)}t`;
  }
  return `${Math.round(kg)}kg`;
}

export function WorkoutCard({ workout }: WorkoutCardProps) {
  return (
    <Link href={`/gym/workout/${workout.id}`}>
      <Card className="transition-colors hover:bg-muted/50 cursor-pointer">
        <CardHeader>
          <CardTitle>{workout.name || "Workout"}</CardTitle>
          <p className="text-xs text-muted-foreground">
            {format(new Date(workout.started_at), "EEE, MMM d, yyyy")}
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2">
            {workout.duration_minutes != null && (
              <Badge variant="secondary">
                <Clock className="mr-1 size-3" />
                {workout.duration_minutes} min
              </Badge>
            )}
            <Badge variant="secondary">
              <Dumbbell className="mr-1 size-3" />
              {workout.exercise_count} exercise
              {workout.exercise_count !== 1 ? "s" : ""}
            </Badge>
            {workout.total_volume_kg > 0 && (
              <Badge variant="secondary">
                <Weight className="mr-1 size-3" />
                {formatVolume(workout.total_volume_kg)}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
