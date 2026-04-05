"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedNumber } from "@/components/streak/animated-number";
import { levelFromXP } from "@/lib/xp";

interface XPLevelCardProps {
  totalXp: number;
}

export function XPLevelCard({ totalXp }: XPLevelCardProps) {
  const { level, currentLevelXP, nextLevelXP, progress } =
    levelFromXP(totalXp);

  return (
    <Card>
      <CardContent className="space-y-3 py-4">
        <div className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-full bg-primary/10">
            <Star className="size-5 text-primary" />
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-sm text-muted-foreground">Level</span>
              <AnimatedNumber
                value={level}
                className="text-2xl font-bold tracking-tight"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(progress * 100, 100)}%` }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            <AnimatedNumber
              value={currentLevelXP}
              className="font-medium text-foreground"
            />{" "}
            / {nextLevelXP.toLocaleString()} XP to next level
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
