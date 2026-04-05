"use client";

import { useTransition } from "react";
import { Minus, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logWater, removeWater } from "@/actions/hydration";
import { ML_PER_GLASS } from "@/lib/constants";

interface AddWaterButtonProps {
  userId: string;
  currentMl: number;
}

export function AddWaterButton({ userId, currentMl }: AddWaterButtonProps) {
  const [isPending, startTransition] = useTransition();
  const canRemove = currentMl >= ML_PER_GLASS;

  function handleAdd() {
    startTransition(async () => {
      await logWater(userId, ML_PER_GLASS);
    });
  }

  function handleRemove() {
    if (!canRemove) return;
    startTransition(async () => {
      await removeWater(userId, ML_PER_GLASS);
    });
  }

  return (
    <div className="flex items-center gap-6">
      <Button
        variant="outline"
        size="icon"
        className="size-12 rounded-full"
        onClick={handleRemove}
        disabled={isPending || !canRemove}
      >
        {isPending ? <Loader2 className="size-5 animate-spin" /> : <Minus className="size-5" />}
      </Button>

      <span className="text-lg font-medium text-muted-foreground">1 glass</span>

      <Button
        variant="outline"
        size="icon"
        className="size-12 rounded-full"
        onClick={handleAdd}
        disabled={isPending}
      >
        {isPending ? <Loader2 className="size-5 animate-spin" /> : <Plus className="size-5" />}
      </Button>
    </div>
  );
}
