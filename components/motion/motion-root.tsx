"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** Players who ask their device for less motion keep the fades but lose the movement. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
