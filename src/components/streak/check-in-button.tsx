"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Circle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkInHabit } from "@/actions/habits";
import { useConfetti } from "@/hooks/use-confetti";
import { cn } from "@/lib/utils";

interface CheckInButtonProps {
  habitId: string;
  userId: string;
  checkedIn: boolean;
  onCheckIn?: (streak: number) => void;
}

export function CheckInButton({
  habitId,
  userId,
  checkedIn,
  onCheckIn,
}: CheckInButtonProps) {
  const [isChecked, setIsChecked] = useState(checkedIn);
  const [isLoading, setIsLoading] = useState(false);
  const confetti = useConfetti();

  const handleCheckIn = async () => {
    if (isChecked || isLoading) return;

    setIsLoading(true);
    try {
      const result = await checkInHabit(habitId, userId);

      setIsChecked(true);

      if (result.isNew) {
        confetti.checkIn();
      }

      onCheckIn?.(result.streak);
    } catch (error) {
      console.error("Check-in failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div whileTap={{ scale: 0.92 }} className="shrink-0">
      <Button
        variant={isChecked ? "default" : "outline"}
        size="sm"
        onClick={handleCheckIn}
        disabled={isLoading || isChecked}
        className={cn(
          "relative min-w-[100px] gap-1.5 transition-colors duration-300",
          isChecked &&
            "border-green-500/20 bg-green-500/10 text-green-600 hover:bg-green-500/10 dark:text-green-400"
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isLoading ? (
            <motion.span
              key="loading"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="flex items-center gap-1.5"
            >
              <Loader2 className="size-4 animate-spin" />
              <span className="text-xs">...</span>
            </motion.span>
          ) : isChecked ? (
            <motion.span
              key="checked"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
              className="flex items-center gap-1.5"
            >
              <CheckCircle2 className="size-4" />
              <span className="text-xs">Done</span>
            </motion.span>
          ) : (
            <motion.span
              key="unchecked"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="flex items-center gap-1.5"
            >
              <Circle className="size-4" />
              <span className="text-xs">Check In</span>
            </motion.span>
          )}
        </AnimatePresence>
      </Button>
    </motion.div>
  );
}
