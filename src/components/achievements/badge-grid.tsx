"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { BadgeCard } from "@/components/achievements/badge-card";
import type { Achievement, AchievementCategory } from "@/types/database";

interface BadgeGridProps {
  achievements: (Achievement & { unlocked: boolean; unlocked_at?: string })[];
}

const categories: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "streak", label: "Streak" },
  { value: "gym", label: "Gym" },
  { value: "diet", label: "Diet" },
  { value: "hydration", label: "Hydration" },
  { value: "general", label: "General" },
];

export function BadgeGrid({ achievements }: BadgeGridProps) {
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered =
    activeCategory === "all"
      ? achievements
      : achievements.filter((a) => a.category === activeCategory);

  // Sort: unlocked first, then by rarity
  const sorted = [...filtered].sort((a, b) => {
    if (a.unlocked && !b.unlocked) return -1;
    if (!a.unlocked && b.unlocked) return 1;
    return 0;
  });

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{unlockedCount}</span>
          {" / "}
          {achievements.length} unlocked
        </p>
      </div>

      <Tabs
        defaultValue="all"
        onValueChange={(val) => setActiveCategory(val as string)}
      >
        <TabsList className="flex-wrap">
          {categories.map((cat) => (
            <TabsTrigger key={cat.value} value={cat.value}>
              {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((cat) => (
          <TabsContent key={cat.value} value={cat.value}>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
              {(cat.value === "all"
                ? sorted
                : [...filtered].sort((a, b) => {
                    if (a.unlocked && !b.unlocked) return -1;
                    if (!a.unlocked && b.unlocked) return 1;
                    return 0;
                  })
              ).map((achievement) => (
                <BadgeCard key={achievement.id} achievement={achievement} />
              ))}
            </div>
            {sorted.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No achievements in this category yet.
              </p>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
