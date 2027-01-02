"use client";

import { useReducedMotion } from "motion/react";
import { AnimateView } from "motion/react-animate-view";
import type { ReactNode } from "react";
import { GLIDE } from "@/lib/motion";

/** Every page change is a short jump: the old page rushes past and the next one comes into focus. */
export default function PageJump({ children }: { children: ReactNode }) {
  const still = useReducedMotion();
  const exit = still
    ? { opacity: 0 }
    : { opacity: 0, transform: "scale(1.35)", filter: "blur(14px)" };
  const enter = still
    ? { opacity: [0, 1] }
    : { opacity: [0, 1], transform: ["scale(.9)", "scale(1)"], filter: ["blur(8px)", "blur(0px)"] };

  return (
    <AnimateView
      exit={{ ...exit, transition: { duration: 0.24, ease: "easeIn" } }}
      enter={{ ...enter, transition: { duration: 0.42, delay: 0.06, ease: GLIDE } }}
    >
      <div className="page">{children}</div>
    </AnimateView>
  );
}
