import confetti from "canvas-confetti";

export function fireCheckInConfetti(origin?: { x: number; y: number }) {
  confetti({
    particleCount: 50,
    spread: 60,
    origin: origin ?? { x: 0.5, y: 0.6 },
    colors: ["#f97316", "#eab308", "#22c55e", "#8b5cf6"],
    disableForReducedMotion: true,
  });
}

export function fireMilestoneConfetti() {
  const end = Date.now() + 1000;
  const frame = () => {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.6 },
      colors: ["#f97316", "#eab308", "#ef4444"],
      disableForReducedMotion: true,
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.6 },
      colors: ["#8b5cf6", "#3b82f6", "#22c55e"],
      disableForReducedMotion: true,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}

export function fireLevelUpConfetti() {
  const end = Date.now() + 2000;
  const frame = () => {
    confetti({
      particleCount: 6,
      startVelocity: 30,
      spread: 360,
      origin: { x: Math.random(), y: Math.random() * 0.4 },
      colors: ["#8b5cf6", "#f97316", "#eab308", "#22c55e", "#ef4444"],
      shapes: ["star", "circle"],
      disableForReducedMotion: true,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}
