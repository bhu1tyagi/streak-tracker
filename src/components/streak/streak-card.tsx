"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { StreakFire } from "@/components/streak/streak-fire";
import { AnimatedNumber } from "@/components/streak/animated-number";
import { CheckInButton } from "@/components/streak/check-in-button";
import type { HabitWithStreak } from "@/types/database";

const ICON_MAP: Record<string, string> = {
  dumbbell: "\uD83C\uDFCB\uFE0F",
  briefcase: "\uD83D\uDCBC",
  apple: "\uD83C\uDF4E",
  droplets: "\uD83D\uDCA7",
  sparkles: "\u2728",
  target: "\uD83C\uDFAF",
  heart: "\u2764\uFE0F",
  book: "\uD83D\uDCDA",
  brain: "\uD83E\uDDE0",
  music: "\uD83C\uDFB5",
  running: "\uD83C\uDFC3",
  meditation: "\uD83E\uDDD8",
  sleep: "\uD83D\uDE34",
  sun: "\u2600\uFE0F",
  moon: "\uD83C\uDF19",
  star: "\u2B50",
  fire: "\uD83D\uDD25",
  coffee: "\u2615",
  pill: "\uD83D\uDC8A",
  tooth: "\uD83E\uDDB7",
};

interface StreakCardProps {
  habit: HabitWithStreak;
  userId: string;
}

export function StreakCard({ habit, userId }: StreakCardProps) {
  const [currentStreak, setCurrentStreak] = useState(
    habit.streak?.current_streak ?? 0
  );
  const longestStreak = habit.streak?.longest_streak ?? 0;
  const icon = ICON_MAP[habit.icon] ?? habit.icon;

  const handleCheckIn = (streak: number) => {
    setCurrentStreak(streak);
  };

  return (
    <Card style={{ borderLeft: `4px solid ${habit.color}` }}>
      <CardContent className="flex items-center gap-3 py-3">
        <div
          className="flex size-10 shrink-0 items-center justify-center rounded-lg text-lg"
          style={{ backgroundColor: habit.color, opacity: 0.12 }}
        >
          <span style={{ opacity: 1 / 0.12 }}>{icon}</span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium leading-tight">
            {habit.name}
          </p>
          <div className="mt-0.5 flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              <StreakFire streak={currentStreak} size={16} />
              <AnimatedNumber
                value={currentStreak}
                className="text-sm font-semibold text-foreground"
              />
              <span className="text-xs text-muted-foreground">
                {currentStreak === 1 ? "day" : "days"}
              </span>
            </div>
            {longestStreak > 0 && (
              <span className="text-xs text-muted-foreground">
                &middot; Best: {longestStreak}d
              </span>
            )}
          </div>
        </div>

        <CheckInButton
          habitId={habit.id}
          userId={userId}
          checkedIn={habit.checked_in_today ?? false}
          onCheckIn={handleCheckIn}
        />
      </CardContent>
    </Card>
  );
}
