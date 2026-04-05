"use client";

import { motion } from "framer-motion";
import { Crown, Zap, Flame, Dumbbell, CalendarCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface PlayerStats {
  profile: {
    id: string;
    display_name: string;
    avatar_emoji: string;
    avatar_color: string;
    total_xp: number;
  };
  level: number;
  totalCheckIns: number;
  bestStreak: number;
  totalWorkouts: number;
}

interface LeaderboardCardsProps {
  players: PlayerStats[];
  currentUserId: string;
}

interface StatCategory {
  key: string;
  label: string;
  icon: React.ReactNode;
  getValue: (p: PlayerStats) => number;
  format: (v: number) => string;
}

const categories: StatCategory[] = [
  {
    key: "xp",
    label: "Total XP",
    icon: <Zap className="size-4" />,
    getValue: (p) => p.profile.total_xp,
    format: (v) => v.toLocaleString(),
  },
  {
    key: "level",
    label: "Level",
    icon: <Crown className="size-4" />,
    getValue: (p) => p.level,
    format: (v) => v.toString(),
  },
  {
    key: "streak",
    label: "Best Streak",
    icon: <Flame className="size-4" />,
    getValue: (p) => p.bestStreak,
    format: (v) => `${v}d`,
  },
  {
    key: "workouts",
    label: "Workouts",
    icon: <Dumbbell className="size-4" />,
    getValue: (p) => p.totalWorkouts,
    format: (v) => v.toString(),
  },
  {
    key: "checkins",
    label: "Check-ins",
    icon: <CalendarCheck className="size-4" />,
    getValue: (p) => p.totalCheckIns,
    format: (v) => v.toString(),
  },
];

function getWinner(
  players: PlayerStats[],
  getValue: (p: PlayerStats) => number
): string | null {
  if (players.length < 2) return players[0]?.profile.id ?? null;
  const sorted = [...players].sort((a, b) => getValue(b) - getValue(a));
  if (getValue(sorted[0]) === getValue(sorted[1])) return null;
  return sorted[0].profile.id;
}

export function LeaderboardCards({
  players,
  currentUserId,
}: LeaderboardCardsProps) {
  if (players.length < 2) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        Add another profile to start competing!
      </div>
    );
  }

  const p1 = players[0];
  const p2 = players[1];

  let p1Wins = 0;
  let p2Wins = 0;
  categories.forEach((cat) => {
    const winnerId = getWinner(players, cat.getValue);
    if (winnerId === p1.profile.id) p1Wins++;
    else if (winnerId === p2.profile.id) p2Wins++;
  });

  const overallWinner =
    p1Wins > p2Wins ? p1.profile.id : p2Wins > p1Wins ? p2.profile.id : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card>
        <CardContent className="py-6">
          {/* Player headers */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 mb-8">
            {/* Player 1 */}
            <div className="flex flex-col items-center gap-2">
              <div
                className="flex size-14 items-center justify-center rounded-full text-2xl border-2 relative"
                style={{ borderColor: p1.profile.avatar_color }}
              >
                {p1.profile.avatar_emoji}
                {overallWinner === p1.profile.id && (
                  <Crown className="size-4 text-amber-500 absolute -top-2 -right-1" />
                )}
              </div>
              <div className="text-center">
                <p className="font-semibold text-sm">
                  {p1.profile.display_name}
                  {p1.profile.id === currentUserId && (
                    <span className="text-muted-foreground font-normal"> (You)</span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">Level {p1.level}</p>
              </div>
            </div>

            {/* VS */}
            <div className="flex flex-col items-center gap-1">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">vs</span>
              <div className="text-lg font-bold tabular-nums">
                <span className={p1Wins > p2Wins ? "text-foreground" : "text-muted-foreground"}>{p1Wins}</span>
                <span className="text-muted-foreground mx-1">-</span>
                <span className={p2Wins > p1Wins ? "text-foreground" : "text-muted-foreground"}>{p2Wins}</span>
              </div>
            </div>

            {/* Player 2 */}
            <div className="flex flex-col items-center gap-2">
              <div
                className="flex size-14 items-center justify-center rounded-full text-2xl border-2 relative"
                style={{ borderColor: p2.profile.avatar_color }}
              >
                {p2.profile.avatar_emoji}
                {overallWinner === p2.profile.id && (
                  <Crown className="size-4 text-amber-500 absolute -top-2 -right-1" />
                )}
              </div>
              <div className="text-center">
                <p className="font-semibold text-sm">
                  {p2.profile.display_name}
                  {p2.profile.id === currentUserId && (
                    <span className="text-muted-foreground font-normal"> (You)</span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">Level {p2.level}</p>
              </div>
            </div>
          </div>

          {/* Stat comparisons */}
          <div className="space-y-4">
            {categories.map((cat) => {
              const v1 = cat.getValue(p1);
              const v2 = cat.getValue(p2);
              const maxVal = Math.max(v1, v2, 1);
              const winnerId = getWinner(players, cat.getValue);
              const p1Winning = winnerId === p1.profile.id;
              const p2Winning = winnerId === p2.profile.id;

              return (
                <div key={cat.key}>
                  {/* Label row */}
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 mb-1.5">
                    <span
                      className={`text-right text-sm tabular-nums ${
                        p1Winning ? "font-bold" : "text-muted-foreground"
                      }`}
                    >
                      {cat.format(v1)}
                    </span>
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      {cat.icon}
                      <span className="text-xs font-medium w-20 text-center">{cat.label}</span>
                    </div>
                    <span
                      className={`text-sm tabular-nums ${
                        p2Winning ? "font-bold" : "text-muted-foreground"
                      }`}
                    >
                      {cat.format(v2)}
                    </span>
                  </div>

                  {/* Bar row */}
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
                    {/* Left bar (grows right-to-left) */}
                    <div className="flex justify-end">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <motion.div
                          className="h-full rounded-full ml-auto"
                          style={{ backgroundColor: p1Winning ? p1.profile.avatar_color : "hsl(var(--muted-foreground) / 0.3)" }}
                          initial={{ width: 0 }}
                          animate={{ width: `${(v1 / maxVal) * 100}%` }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                    {/* Spacer matching the label width */}
                    <div className="w-[calc(1rem+5rem+0.375rem)]" />
                    {/* Right bar */}
                    <div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: p2Winning ? p2.profile.avatar_color : "hsl(var(--muted-foreground) / 0.3)" }}
                          initial={{ width: 0 }}
                          animate={{ width: `${(v2 / maxVal) * 100}%` }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
