"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { createHabit } from "@/actions/habits";
import { HABIT_CATEGORY_CONFIG } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { HabitCategory, HabitFrequency } from "@/types/database";

const ICON_OPTIONS = [
  { value: "dumbbell", label: "Dumbbell" },
  { value: "briefcase", label: "Briefcase" },
  { value: "apple", label: "Apple" },
  { value: "droplets", label: "Droplets" },
  { value: "sparkles", label: "Sparkles" },
  { value: "target", label: "Target" },
  { value: "heart", label: "Heart" },
  { value: "book", label: "Book" },
  { value: "brain", label: "Brain" },
  { value: "music", label: "Music" },
  { value: "running", label: "Running" },
  { value: "meditation", label: "Meditation" },
  { value: "coffee", label: "Coffee" },
  { value: "pill", label: "Pill" },
  { value: "tooth", label: "Tooth" },
  { value: "star", label: "Star" },
  { value: "fire", label: "Fire" },
  { value: "sun", label: "Sun" },
  { value: "moon", label: "Moon" },
  { value: "sleep", label: "Sleep" },
];

const COLOR_OPTIONS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899",
];

const FREQUENCY_OPTIONS: { value: HabitFrequency; label: string }[] = [
  { value: "daily", label: "Daily" },
  { value: "weekdays", label: "Weekdays" },
  { value: "weekends", label: "Weekends" },
  { value: "custom", label: "Custom" },
];

interface NewHabitDialogProps {
  userId: string;
}

export function NewHabitDialog({ userId }: NewHabitDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const [name, setName] = useState("");
  const [category, setCategory] = useState<HabitCategory>("custom");
  const [icon, setIcon] = useState("target");
  const [color, setColor] = useState("#8b5cf6");
  const [frequency, setFrequency] = useState<HabitFrequency>("daily");
  const [targetPerDay, setTargetPerDay] = useState(1);
  const [unit, setUnit] = useState("");

  function resetForm() {
    setName("");
    setCategory("custom");
    setIcon("target");
    setColor("#8b5cf6");
    setFrequency("daily");
    setTargetPerDay(1);
    setUnit("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter a habit name");
      return;
    }

    startTransition(async () => {
      try {
        await createHabit({
          user_id: userId,
          name: name.trim(),
          category,
          icon,
          color,
          frequency,
          target_per_day: targetPerDay,
          unit: unit.trim() || undefined,
        });
        toast.success(`Created habit "${name.trim()}"`);
        setOpen(false);
        resetForm();
        router.refresh();
      } catch {
        toast.error("Failed to create habit");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" className="gap-1.5">
            <Plus className="size-4" />
            New Habit
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Habit</DialogTitle>
            <DialogDescription>
              Define a new habit to track daily. Build streaks and earn XP!
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="habit-name">Name</Label>
              <Input
                id="habit-name"
                placeholder="e.g., Morning Workout"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={category}
                onValueChange={(val) => setCategory(val as HabitCategory)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(HABIT_CATEGORY_CONFIG).map(([key, config]) => (
                    <SelectItem key={key} value={key}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Icon */}
            <div className="space-y-2">
              <Label>Icon</Label>
              <Select value={icon} onValueChange={(v) => v && setIcon(v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select icon" />
                </SelectTrigger>
                <SelectContent>
                  {ICON_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Color picker */}
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex flex-wrap gap-2">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className="size-8 rounded-full border-2 transition-transform hover:scale-110"
                    style={{
                      backgroundColor: c,
                      borderColor: color === c ? "white" : "transparent",
                      boxShadow: color === c ? `0 0 0 2px ${c}` : "none",
                    }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
            </div>

            {/* Frequency */}
            <div className="space-y-2">
              <Label>Frequency</Label>
              <Select
                value={frequency}
                onValueChange={(val) => setFrequency(val as HabitFrequency)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  {FREQUENCY_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Target per day */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="target">Target per day</Label>
                <Input
                  id="target"
                  type="number"
                  min={1}
                  value={targetPerDay}
                  onChange={(e) => setTargetPerDay(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unit (optional)</Label>
                <Input
                  id="unit"
                  placeholder="e.g., times, minutes"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create Habit"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
