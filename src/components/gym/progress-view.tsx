"use client";

import { useState, useEffect, useTransition } from "react";
import type { Exercise } from "@/types/database";
import { getExerciseHistory } from "@/actions/gym";
import { ProgressChart } from "@/components/gym/progress-chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";

interface ProgressViewProps {
  exercises: Exercise[];
  userId: string;
}

interface HistoryData {
  date: string;
  maxWeight: number;
  maxReps: number;
  totalVolume: number;
  estimated1RM: number;
}

export function ProgressView({ exercises, userId }: ProgressViewProps) {
  const [selectedId, setSelectedId] = useState<string>(
    exercises[0]?.id ?? ""
  );
  const [data, setData] = useState<HistoryData[]>([]);
  const [isPending, startTransition] = useTransition();

  const selectedExercise = exercises.find((e) => e.id === selectedId);

  useEffect(() => {
    if (!selectedId) return;

    startTransition(async () => {
      try {
        const history = await getExerciseHistory(selectedId, userId);
        setData(history);
      } catch (err) {
        console.error("Failed to fetch exercise history:", err);
        setData([]);
      }
    });
  }, [selectedId, userId]);

  // Group exercises by muscle group for the selector
  const grouped = new Map<string, Exercise[]>();
  for (const ex of exercises) {
    const group = ex.muscle_group;
    if (!grouped.has(group)) grouped.set(group, []);
    grouped.get(group)!.push(ex);
  }

  return (
    <div className="space-y-6">
      {/* Exercise selector */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Select Exercise</label>
        <Select value={selectedId} onValueChange={(val) => { if (val) setSelectedId(val); }}>
          <SelectTrigger className="w-full max-w-sm">
            <SelectValue placeholder="Choose an exercise" />
          </SelectTrigger>
          <SelectContent>
            {Array.from(grouped.entries()).map(([group, groupExercises]) => (
              <SelectGroup key={group}>
                <SelectLabel className="capitalize">
                  {group.replace("_", " ")}
                </SelectLabel>
                {groupExercises.map((ex) => (
                  <SelectItem key={ex.id} value={ex.id}>
                    {ex.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Chart */}
      {isPending ? (
        <div className="flex items-center justify-center py-12">
          <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : (
        <ProgressChart
          data={data}
          exerciseName={selectedExercise?.name ?? "Exercise"}
        />
      )}
    </div>
  );
}
