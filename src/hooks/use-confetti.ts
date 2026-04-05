"use client";

import { useCallback } from "react";
import { fireCheckInConfetti, fireMilestoneConfetti, fireLevelUpConfetti } from "@/lib/confetti";

export function useConfetti() {
  const checkIn = useCallback((origin?: { x: number; y: number }) => {
    fireCheckInConfetti(origin);
  }, []);

  const milestone = useCallback(() => {
    fireMilestoneConfetti();
  }, []);

  const levelUp = useCallback(() => {
    fireLevelUpConfetti();
  }, []);

  return { checkIn, milestone, levelUp };
}
