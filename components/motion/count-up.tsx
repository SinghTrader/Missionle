"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect } from "react";
import { formatDistance } from "@/lib/missions/engine";
import { GLIDE } from "@/lib/motion";

/** A distance that runs up from zero. Screen readers get the final number straight away. */
export function CountUp({ value, delay = 0 }: { value: number; delay?: number }) {
  const shown = useMotionValue(0);
  const text = useTransform(shown, formatDistance);
  const still = useReducedMotion();

  useEffect(() => {
    if (still) {
      shown.set(value);
      return;
    }
    const controls = animate(shown, value, { duration: 1.1, delay, ease: GLIDE });
    return () => controls.stop();
  }, [delay, shown, still, value]);

  return (
    <>
      <span className="sr-only">{formatDistance(value)}</span>
      <motion.span aria-hidden="true">{text}</motion.span>
    </>
  );
}
