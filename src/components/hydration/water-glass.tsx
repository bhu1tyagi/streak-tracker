"use client";

import { ML_PER_GLASS } from "@/lib/constants";

interface WaterGlassProps {
  current: number;
  goal: number;
}

export function WaterGlass({ current, goal }: WaterGlassProps) {
  const glassesConsumed = Math.floor(current / ML_PER_GLASS);
  const totalGlasses = Math.round(goal / ML_PER_GLASS);
  const percentage = Math.min((current / goal) * 100, 100);

  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex items-center justify-center">
        <svg width="180" height="180" viewBox="0 0 180 180">
          {/* Background circle */}
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-muted/60"
          />
          {/* Progress circle */}
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            className="text-blue-500 transition-all duration-500 ease-out"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 90 90)"
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-4xl font-bold tabular-nums">{glassesConsumed}</span>
          <span className="text-sm text-muted-foreground">/ {totalGlasses} glasses</span>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        {(current / 1000).toFixed(1)}L of {(goal / 1000).toFixed(0)}L
      </p>
    </div>
  );
}
