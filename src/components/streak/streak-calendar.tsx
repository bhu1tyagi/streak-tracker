"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface StreakCalendarProps {
  checkIns: { check_in_date: string; value: number }[];
  color?: string;
}

const CELL_SIZE = 12;
const CELL_GAP = 2;
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];
const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getIntensityClass(value: number, maxValue: number): string {
  if (value === 0) return "bg-muted";
  const ratio = maxValue > 0 ? value / maxValue : 0;
  if (ratio <= 0.25) return "bg-green-200 dark:bg-green-900";
  if (ratio <= 0.5) return "bg-green-400 dark:bg-green-700";
  if (ratio <= 0.75) return "bg-green-500 dark:bg-green-500";
  return "bg-green-600 dark:bg-green-400";
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function StreakCalendar({ checkIns, color }: StreakCalendarProps) {
  const [hoveredCell, setHoveredCell] = useState<string | null>(null);

  const { grid, monthPositions, maxValue } = useMemo(() => {
    // Build a map of check-in values by date
    const valueMap = new Map<string, number>();
    let max = 1;
    for (const ci of checkIns) {
      valueMap.set(ci.check_in_date, ci.value);
      if (ci.value > max) max = ci.value;
    }

    // Generate last 365 days
    const today = new Date();
    const days: { date: Date; dateStr: string; value: number }[] = [];

    for (let i = 364; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      days.push({
        date: new Date(d),
        dateStr,
        value: valueMap.get(dateStr) ?? 0,
      });
    }

    // Arrange into weeks (columns) x days (rows)
    // Start from the first day, pad initial week if needed
    const firstDay = days[0].date.getDay(); // 0=Sun, 1=Mon...
    const weeks: (typeof days[number] | null)[][] = [];
    let currentWeek: (typeof days[number] | null)[] = [];

    // Pad the first week
    for (let i = 0; i < firstDay; i++) {
      currentWeek.push(null);
    }

    for (const day of days) {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      weeks.push(currentWeek);
    }

    // Calculate month label positions
    const months: { label: string; col: number }[] = [];
    let lastMonth = -1;
    for (let col = 0; col < weeks.length; col++) {
      // Find the first non-null day in this week
      const firstDayInWeek = weeks[col].find((d) => d !== null);
      if (firstDayInWeek) {
        const month = firstDayInWeek.date.getMonth();
        if (month !== lastMonth) {
          months.push({ label: MONTH_LABELS[month], col });
          lastMonth = month;
        }
      }
    }

    return { grid: weeks, monthPositions: months, maxValue: max };
  }, [checkIns]);

  const leftPadding = 28;
  const topPadding = 18;
  const totalWidth = leftPadding + grid.length * (CELL_SIZE + CELL_GAP);
  const totalHeight = topPadding + 7 * (CELL_SIZE + CELL_GAP);

  return (
    <TooltipProvider>
      <div className="overflow-x-auto">
        <div
          className="relative"
          style={{ minWidth: totalWidth, height: totalHeight }}
        >
          {/* Month labels */}
          {monthPositions.map((m) => (
            <span
              key={`${m.label}-${m.col}`}
              className="absolute text-[10px] text-muted-foreground"
              style={{
                left: leftPadding + m.col * (CELL_SIZE + CELL_GAP),
                top: 0,
              }}
            >
              {m.label}
            </span>
          ))}

          {/* Day labels */}
          {DAY_LABELS.map((label, i) =>
            label ? (
              <span
                key={`day-${i}`}
                className="absolute text-[10px] text-muted-foreground"
                style={{
                  left: 0,
                  top: topPadding + i * (CELL_SIZE + CELL_GAP) + 1,
                }}
              >
                {label}
              </span>
            ) : null
          )}

          {/* Grid cells */}
          {grid.map((week, col) =>
            week.map((day, row) => {
              if (!day) return null;
              const x = leftPadding + col * (CELL_SIZE + CELL_GAP);
              const y = topPadding + row * (CELL_SIZE + CELL_GAP);

              return (
                <Tooltip key={day.dateStr}>
                  <TooltipTrigger
                    className={cn(
                      "absolute rounded-sm transition-colors",
                      getIntensityClass(day.value, maxValue)
                    )}
                    style={{
                      left: x,
                      top: y,
                      width: CELL_SIZE,
                      height: CELL_SIZE,
                      ...(day.value > 0 && color
                        ? {
                            backgroundColor: color,
                            opacity:
                              0.2 +
                              0.8 *
                                (maxValue > 0 ? day.value / maxValue : 0),
                          }
                        : {}),
                    }}
                    onMouseEnter={() => setHoveredCell(day.dateStr)}
                    onMouseLeave={() => setHoveredCell(null)}
                  />
                  <TooltipContent>
                    <p className="text-xs">
                      {formatDate(day.date)}
                      {day.value > 0
                        ? ` - ${day.value} ${day.value === 1 ? "check-in" : "check-ins"}`
                        : " - No activity"}
                    </p>
                  </TooltipContent>
                </Tooltip>
              );
            })
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}
