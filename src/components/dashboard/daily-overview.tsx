"use client";

import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import Link from "next/link";
import { StreakCard } from "@/components/streak/streak-card";
import { staggerContainer, staggerItem } from "@/lib/animations";
import type { HabitWithStreak } from "@/types/database";
import { Button } from "@/components/ui/button";

interface DailyOverviewProps {
  habits: HabitWithStreak[];
  userId: string;
}

export function DailyOverview({ habits, userId }: DailyOverviewProps) {
  const completedCount = habits.filter((h) => h.checked_in_today).length;
  const totalCount = habits.length;

  if (totalCount === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-8 text-center">
        <div className="text-4xl">
          <span role="img" aria-label="target">
            {"\uD83C\uDFAF"}
          </span>
        </div>
        <div>
          <h3 className="text-base font-medium">No habits yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first habit to start building streaks.
          </p>
        </div>
        <Link href="/habits/new">
          <Button size="sm" className="gap-1.5">
            <Plus className="size-4" />
            Create Habit
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Today&apos;s Habits</h2>
        <span className="text-sm text-muted-foreground">
          {completedCount}/{totalCount} complete
        </span>
      </div>

      {/* Habit list */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-2"
      >
        {habits.map((habit) => (
          <motion.div key={habit.id} variants={staggerItem}>
            <StreakCard habit={habit} userId={userId} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
