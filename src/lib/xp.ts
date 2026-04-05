export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.round((100 * Math.pow(level, 1.5)) / 50) * 50;
}

export function levelFromXP(totalXP: number): {
  level: number;
  currentLevelXP: number;
  nextLevelXP: number;
  progress: number;
} {
  let level = 1;
  while (xpForLevel(level + 1) <= totalXP) level++;
  const current = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return {
    level,
    currentLevelXP: totalXP - current,
    nextLevelXP: next - current,
    progress: next - current > 0 ? (totalXP - current) / (next - current) : 0,
  };
}

export const XP_REWARDS = {
  HABIT_CHECK_IN: 10,
  ALL_HABITS_DONE: 25,
  TODO_COMPLETE: 5,
  TODO_URGENT_COMPLETE: 15,
  WORKOUT_LOG: 20,
  PERSONAL_RECORD: 50,
  MEAL_LOG: 5,
  CALORIE_TARGET: 15,
  WATER_GOAL: 10,
} as const;
