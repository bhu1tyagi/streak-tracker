"use client";

import { motion } from "framer-motion";
import { levelFromXP } from "@/lib/xp";

interface XPProgressBarProps {
  totalXp: number;
}

export function XPProgressBar({ totalXp }: XPProgressBarProps) {
  const { level, currentLevelXP, nextLevelXP, progress } = levelFromXP(totalXp);
  const xpToNext = nextLevelXP - currentLevelXP;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-violet-600 text-lg font-bold text-white shadow-lg shadow-purple-500/30"
          >
            {level}
          </motion.div>
          <div>
            <p className="text-sm font-semibold">Level {level}</p>
            <p className="text-xs text-muted-foreground">
              {totalXp.toLocaleString()} total XP
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          {xpToNext} XP to Level {level + 1}
        </p>
      </div>

      <div className="relative h-3 overflow-hidden rounded-full bg-muted">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-purple-500 to-violet-600"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(progress * 100, 100)}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      <div className="flex justify-between text-[10px] text-muted-foreground">
        <span>{currentLevelXP} XP</span>
        <span>{nextLevelXP} XP</span>
      </div>
    </div>
  );
}
