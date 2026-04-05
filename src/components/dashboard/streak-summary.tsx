"use client";

import { useMemo } from "react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { StreakFire } from "@/components/streak/streak-fire";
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

interface StreakSummaryProps {
  habits: HabitWithStreak[];
}

export function StreakSummary({ habits }: StreakSummaryProps) {
  const activeStreaks = useMemo(() => {
    return habits
      .filter((h) => (h.streak?.current_streak ?? 0) >= 1)
      .sort(
        (a, b) =>
          (b.streak?.current_streak ?? 0) - (a.streak?.current_streak ?? 0)
      );
  }, [habits]);

  if (activeStreaks.length === 0) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground">
        Active Streaks
      </h3>
      <ScrollArea className="w-full">
        <div className="flex gap-2 pb-2">
          {activeStreaks.map((habit) => {
            const icon = ICON_MAP[habit.icon] ?? habit.icon;
            const streak = habit.streak?.current_streak ?? 0;

            return (
              <div
                key={habit.id}
                className="flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm"
                style={{
                  borderColor: `${habit.color}40`,
                  backgroundColor: `${habit.color}08`,
                }}
              >
                <span className="text-base">{icon}</span>
                <span className="font-semibold tabular-nums">{streak}</span>
                <StreakFire streak={streak} size={14} />
              </div>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
