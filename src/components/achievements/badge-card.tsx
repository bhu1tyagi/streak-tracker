"use client";

import { motion } from "framer-motion";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import type { Achievement, AchievementRarity } from "@/types/database";
import { HelpCircle } from "lucide-react";

interface BadgeCardProps {
  achievement: Achievement & { unlocked: boolean; unlocked_at?: string };
}

const rarityColors: Record<AchievementRarity, string> = {
  common: "#9ca3af",
  uncommon: "#22c55e",
  rare: "#3b82f6",
  epic: "#8b5cf6",
  legendary: "#f59e0b",
};

const rarityGlow: Record<AchievementRarity, string> = {
  common: "shadow-gray-400/20",
  uncommon: "shadow-green-500/30",
  rare: "shadow-blue-500/30",
  epic: "shadow-purple-500/40",
  legendary: "shadow-amber-500/50",
};

const rarityLabels: Record<AchievementRarity, string> = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};

export function BadgeCard({ achievement }: BadgeCardProps) {
  const color = rarityColors[achievement.rarity];
  const glow = rarityGlow[achievement.rarity];

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          render={
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className={`flex flex-col items-center gap-2 rounded-xl p-3 text-center transition-colors ${
                achievement.unlocked
                  ? `cursor-default shadow-lg ${glow}`
                  : "cursor-default opacity-60 grayscale"
              }`}
              style={{
                borderWidth: 2,
                borderStyle: "solid",
                borderColor: achievement.unlocked ? color : "hsl(var(--border))",
              }}
            >
              <div
                className="flex size-12 items-center justify-center rounded-full text-2xl"
                style={{
                  backgroundColor: achievement.unlocked
                    ? `${color}20`
                    : "hsl(var(--muted))",
                }}
              >
                {achievement.unlocked ? (
                  <span>{achievement.icon}</span>
                ) : (
                  <HelpCircle className="size-6 text-muted-foreground" />
                )}
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-medium leading-tight">
                  {achievement.unlocked || !achievement.is_hidden
                    ? achievement.name
                    : "???"}
                </p>
                <p
                  className="text-[10px] font-medium"
                  style={{ color }}
                >
                  {rarityLabels[achievement.rarity]}
                </p>
              </div>
            </motion.div>
          }
        />
        <TooltipContent>
          <div className="max-w-48 space-y-1 text-center">
            <p className="font-medium">{achievement.name}</p>
            <p className="text-xs opacity-80">{achievement.description}</p>
            {achievement.unlocked && achievement.unlocked_at && (
              <p className="text-[10px] opacity-60">
                Unlocked{" "}
                {new Date(achievement.unlocked_at).toLocaleDateString()}
              </p>
            )}
            <p className="text-[10px] opacity-60">
              +{achievement.xp_reward} XP
            </p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
