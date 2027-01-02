"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import type { ReactNode } from "react";
import { formatDistance } from "@/lib/missions/engine";
import { GLIDE, SETTLE } from "@/lib/motion";

interface FlightHudProps {
  title: string;
  rounds: number;
  step: number;
  /** Follows the ship while it flies. */
  distance: MotionValue<number>;
  children?: ReactNode;
}

export function FlightHud({ title, rounds, step, distance, children }: FlightHudProps) {
  const reading = useTransform(distance, formatDistance);

  return (
    <div className="hud">
      <div className="hud__mission">
        <strong>{title}</strong>
        {children}
      </div>
      <ol className="hud__rounds" aria-label="Round progress">
        {Array.from({ length: rounds }, (_, index) => <Round key={index} index={index} step={step} />)}
      </ol>
      <div className="hud__distance">
        <span>Distance from Home Base</span>
        <motion.strong>{reading}</motion.strong>
      </div>
    </div>
  );
}

function Round({ index, step }: { index: number; step: number }) {
  const done = index < step;
  return (
    <li
      className={done ? "hud__round hud__round--done" : "hud__round"}
      aria-label={`Round ${index + 1}${done ? " completed" : ""}`}
      aria-current={index === step ? "step" : undefined}
    >
      {index === step && <motion.span className="hud__marker" layoutId="current-round" transition={SETTLE} />}
      {done ? (
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <motion.path
            d="M3.5 8.5 6.7 11.5 12.5 4.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.4, ease: GLIDE }}
          />
        </svg>
      ) : index + 1}
    </li>
  );
}
