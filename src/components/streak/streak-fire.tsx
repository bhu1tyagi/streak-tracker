"use client";

import { motion } from "framer-motion";

interface StreakFireProps {
  streak: number;
  size?: number;
}

export function StreakFire({ streak, size = 24 }: StreakFireProps) {
  if (streak <= 0) return null;

  const animated = streak >= 7;

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer flame */}
        <motion.path
          d="M12 2C12 2 4 10 4 15C4 19.4183 7.58172 23 12 23C16.4183 23 20 19.4183 20 15C20 10 12 2 12 2Z"
          fill="#eab308"
          animate={animated ? { opacity: [0.85, 1, 0.85] } : {}}
          transition={animated ? { duration: 2, repeat: Infinity, ease: "easeInOut" } : {}}
          style={{ transformOrigin: "center bottom" }}
        />
        {/* Mid flame */}
        <path
          d="M12 5C12 5 6.5 11.5 6.5 15.5C6.5 18.5376 8.96243 21 12 21C15.0376 21 17.5 18.5376 17.5 15.5C17.5 11.5 12 5 12 5Z"
          fill="#f97316"
        />
        {/* Inner flame */}
        <path
          d="M12 9C12 9 8.5 13 8.5 16C8.5 17.933 10.067 19.5 12 19.5C13.933 19.5 15.5 17.933 15.5 16C15.5 13 12 9 12 9Z"
          fill="#ef4444"
        />
      </svg>
    </motion.div>
  );
}
