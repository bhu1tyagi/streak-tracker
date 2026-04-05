export const PROFILE_COOKIE_NAME = "streak-tracker-profile-id";
export const PROFILE_STORAGE_KEY = "streak-tracker-profile-id";

export const AVATAR_EMOJIS = ["💪", "🔥", "⚡", "🏆", "🎯", "🌟", "🦁", "🐺", "🦅", "🐉", "🧬", "💎"];
export const AVATAR_COLORS = [
  "#8b5cf6", "#f97316", "#22c55e", "#3b82f6",
  "#ef4444", "#eab308", "#ec4899", "#06b6d4",
  "#14b8a6", "#f43f5e", "#a855f7", "#6366f1",
];

export const HABIT_CATEGORY_CONFIG: Record<string, { label: string; icon: string; color: string }> = {
  gym: { label: "Gym", icon: "dumbbell", color: "#ef4444" },
  work: { label: "Work", icon: "briefcase", color: "#3b82f6" },
  diet: { label: "Diet", icon: "apple", color: "#22c55e" },
  hydration: { label: "Hydration", icon: "droplets", color: "#06b6d4" },
  skin_care: { label: "Skin Care", icon: "sparkles", color: "#ec4899" },
  custom: { label: "Custom", icon: "target", color: "#8b5cf6" },
};

export const ML_PER_GLASS = 250;
export const DEFAULT_WATER_GOAL_GLASSES = 16; // 16 glasses = 4L
export const DEFAULT_WATER_GOAL_ML = DEFAULT_WATER_GOAL_GLASSES * ML_PER_GLASS;
