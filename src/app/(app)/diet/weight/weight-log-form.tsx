"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { logWeight } from "@/actions/diet";

interface WeightLogFormProps {
  userId: string;
}

export function WeightLogForm({ userId }: WeightLogFormProps) {
  const [isPending, startTransition] = useTransition();
  const [weight, setWeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [saved, setSaved] = useState(false);

  function handleSubmit() {
    const weightKg = parseFloat(weight);
    if (isNaN(weightKg) || weightKg <= 0) return;

    const bodyFatPct = bodyFat ? parseFloat(bodyFat) : undefined;

    startTransition(async () => {
      await logWeight(userId, weightKg, bodyFatPct);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="weight">Weight (kg)</Label>
          <Input
            id="weight"
            type="number"
            step="0.1"
            placeholder="e.g. 75.5"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bodyFat">Body Fat % (optional)</Label>
          <Input
            id="bodyFat"
            type="number"
            step="0.1"
            placeholder="e.g. 15.0"
            value={bodyFat}
            onChange={(e) => setBodyFat(e.target.value)}
          />
        </div>
      </div>
      <Button
        onClick={handleSubmit}
        disabled={isPending || !weight}
        className="w-full"
      >
        {isPending ? "Saving..." : saved ? "Saved!" : "Log Weight"}
      </Button>
    </div>
  );
}
