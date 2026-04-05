"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from "recharts";
import { format, parseISO } from "date-fns";

interface WeightChartProps {
  data: { log_date: string; weight_kg: number }[];
}

function computeMovingAverage(
  data: { log_date: string; weight_kg: number }[],
  window: number = 7
): (number | null)[] {
  return data.map((_, i) => {
    if (i < window - 1) return null;
    const slice = data.slice(i - window + 1, i + 1);
    const avg = slice.reduce((sum, d) => sum + d.weight_kg, 0) / slice.length;
    return Math.round(avg * 10) / 10;
  });
}

export function WeightChart({ data }: WeightChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-dashed">
        <p className="text-sm text-muted-foreground">
          No weight data yet. Start logging your weight!
        </p>
      </div>
    );
  }

  const movingAvg = computeMovingAverage(data);

  const chartData = data.map((d, i) => ({
    date: d.log_date,
    weight: d.weight_kg,
    avg: movingAvg[i],
  }));

  const weights = data.map((d) => d.weight_kg);
  const minWeight = Math.floor(Math.min(...weights) - 1);
  const maxWeight = Math.ceil(Math.max(...weights) + 1);

  return (
    <ResponsiveContainer width="100%" height={250}>
      <ComposedChart data={chartData}>
        <defs>
          <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" />
        <XAxis
          dataKey="date"
          tickFormatter={(val) => {
            try {
              return format(parseISO(val), "MMM d");
            } catch {
              return val;
            }
          }}
          className="text-xs"
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
        />
        <YAxis
          domain={[minWeight, maxWeight]}
          className="text-xs"
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
          tickFormatter={(val) => `${val}kg`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
            fontSize: "12px",
          }}
          labelFormatter={(val) => {
            try {
              return format(parseISO(val as string), "MMM d, yyyy");
            } catch {
              return val as string;
            }
          }}
          formatter={(value, name) => [
            `${value} kg`,
            name === "weight" ? "Weight" : "7-day avg",
          ]}
        />
        <Area
          type="monotone"
          dataKey="weight"
          fill="url(#weightGradient)"
          stroke="none"
        />
        <Line
          type="monotone"
          dataKey="weight"
          stroke="#8b5cf6"
          strokeWidth={2}
          dot={{ fill: "#8b5cf6", r: 3 }}
          activeDot={{ r: 5 }}
        />
        <Line
          type="monotone"
          dataKey="avg"
          stroke="#8b5cf6"
          strokeWidth={1.5}
          strokeDasharray="5 5"
          dot={false}
          connectNulls={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
