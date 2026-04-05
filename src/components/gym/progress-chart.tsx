"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProgressChartProps {
  data: {
    date: string;
    estimated1RM: number;
    maxWeight: number;
    totalVolume: number;
  }[];
  exerciseName: string;
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border bg-popover p-3 text-sm shadow-md">
      <p className="mb-1.5 font-medium text-foreground">
        {format(new Date(label), "MMM d, yyyy")}
      </p>
      {payload.map((entry: any) => (
        <div
          key={entry.dataKey}
          className="flex items-center justify-between gap-4"
        >
          <span
            className="flex items-center gap-1.5 text-muted-foreground"
          >
            <span
              className="inline-block size-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-medium tabular-nums">
            {entry.dataKey === "totalVolume"
              ? `${Math.round(entry.value).toLocaleString()} kg`
              : `${entry.value} kg`}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ProgressChart({ data, exerciseName }: ProgressChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{exerciseName} - Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="py-8 text-center text-sm text-muted-foreground">
            No data available yet. Complete workouts with this exercise to see progress.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{exerciseName} - Progress</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-muted/30"
            />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11 }}
              className="text-muted-foreground"
              tickFormatter={(val) => format(new Date(val), "MMM d")}
            />
            <YAxis
              yAxisId="weight"
              tick={{ fontSize: 11 }}
              className="text-muted-foreground"
              label={{
                value: "Weight (kg)",
                angle: -90,
                position: "insideLeft",
                style: { fontSize: 11 },
              }}
            />
            <YAxis
              yAxisId="volume"
              orientation="right"
              tick={{ fontSize: 11 }}
              className="text-muted-foreground"
              label={{
                value: "Volume (kg)",
                angle: 90,
                position: "insideRight",
                style: { fontSize: 11 },
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              yAxisId="weight"
              type="monotone"
              dataKey="estimated1RM"
              name="Est. 1RM"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              yAxisId="weight"
              type="monotone"
              dataKey="maxWeight"
              name="Max Weight"
              stroke="hsl(var(--chart-2))"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              yAxisId="volume"
              type="monotone"
              dataKey="totalVolume"
              name="Total Volume"
              stroke="hsl(var(--chart-3))"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={{ r: 2 }}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
