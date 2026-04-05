"use client";

import { motion } from "framer-motion";

interface MacroRingsProps {
  current: { calories: number; protein: number; carbs: number; fat: number };
  goals: { calories: number; protein: number; carbs: number; fat: number };
}

function Ring({
  radius,
  progress,
  color,
  strokeWidth = 8,
  delay = 0,
}: {
  radius: number;
  progress: number;
  color: string;
  strokeWidth?: number;
  delay?: number;
}) {
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.min(progress, 1);
  const offset = circumference * (1 - clampedProgress);

  return (
    <>
      <circle
        cx="90"
        cy="90"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        className="text-muted/30"
      />
      <motion.circle
        cx="90"
        cy="90"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1, delay, ease: "easeOut" }}
        transform="rotate(-90 90 90)"
      />
    </>
  );
}

export function MacroRings({ current, goals }: MacroRingsProps) {
  const proteinProgress = goals.protein > 0 ? current.protein / goals.protein : 0;
  const carbsProgress = goals.carbs > 0 ? current.carbs / goals.carbs : 0;
  const fatProgress = goals.fat > 0 ? current.fat / goals.fat : 0;

  const macros = [
    {
      label: "Protein",
      current: current.protein,
      goal: goals.protein,
      color: "#8b5cf6",
      unit: "g",
    },
    {
      label: "Carbs",
      current: current.carbs,
      goal: goals.carbs,
      color: "#3b82f6",
      unit: "g",
    },
    {
      label: "Fat",
      current: current.fat,
      goal: goals.fat,
      color: "#f97316",
      unit: "g",
    },
  ];

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <svg width="180" height="180" viewBox="0 0 180 180">
          {/* Fat - outermost ring */}
          <Ring
            radius={80}
            progress={fatProgress}
            color="#f97316"
            strokeWidth={10}
            delay={0.2}
          />
          {/* Carbs - middle ring */}
          <Ring
            radius={65}
            progress={carbsProgress}
            color="#3b82f6"
            strokeWidth={10}
            delay={0.1}
          />
          {/* Protein - innermost ring */}
          <Ring
            radius={50}
            progress={proteinProgress}
            color="#8b5cf6"
            strokeWidth={10}
            delay={0}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-2xl font-bold"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {Math.round(current.calories)}
          </motion.span>
          <span className="text-xs text-muted-foreground">
            / {goals.calories} kcal
          </span>
        </div>
      </div>

      {/* Macro labels */}
      <div className="flex gap-6">
        {macros.map((macro) => (
          <div key={macro.label} className="flex items-center gap-2">
            <div
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: macro.color }}
            />
            <div className="text-xs">
              <span className="font-medium">{macro.label}</span>
              <span className="text-muted-foreground">
                {" "}
                {Math.round(macro.current)}/{macro.goal}
                {macro.unit}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
