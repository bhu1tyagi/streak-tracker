"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { format, parseISO } from "date-fns";

interface HydrationWeeklyChartProps {
  data: { date: string; amount: number; goal: number }[];
}

export function HydrationWeeklyChart({ data }: HydrationWeeklyChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-dashed">
        <p className="text-sm text-muted-foreground">
          No hydration data yet. Start logging water!
        </p>
      </div>
    );
  }

  const goalLine = data.length > 0 ? data[0].goal : 3000;

  const chartData = data.map((d) => ({
    date: d.date,
    amount: d.amount,
    label: (() => {
      try {
        return format(parseISO(d.date), "EEE");
      } catch {
        return d.date;
      }
    })(),
  }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={chartData}>
        <XAxis
          dataKey="label"
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
        />
        <YAxis
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
          tickFormatter={(val) => `${val / 1000}L`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
            fontSize: "12px",
          }}
          labelFormatter={(_, payload) => {
            if (payload?.[0]?.payload?.date) {
              try {
                return format(parseISO(payload[0].payload.date), "MMM d, yyyy");
              } catch {
                return "";
              }
            }
            return "";
          }}
          formatter={(value) => [`${value} ml`, "Water"]}
        />
        <ReferenceLine
          y={goalLine}
          stroke="hsl(var(--muted-foreground))"
          strokeDasharray="3 3"
          label={{
            value: "Goal",
            fill: "hsl(var(--muted-foreground))",
            fontSize: 10,
          }}
        />
        <Bar
          dataKey="amount"
          fill="#0ea5e9"
          radius={[4, 4, 0, 0]}
          maxBarSize={40}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
