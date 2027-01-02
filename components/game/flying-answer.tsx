"use client";

import { motion } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import type { Tier } from "@/lib/game/tiers";

interface FlyingAnswerProps { text: string; passed: Tier | null; onReady: (width: number) => void }

/** The answer on its way up. The world draws the engines underneath and moves past it. */
export function FlyingAnswer({ text, passed, onReady }: FlyingAnswerProps) {
  const pill = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { onReady(pill.current?.offsetWidth ?? 200); }, [onReady]);

  return (
    <motion.div
      className="flyer"
      initial={{ y: 190, opacity: 0, scale: 0.7 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.5, transition: { duration: 0.16 } }}
      transition={{ type: "spring", visualDuration: 0.5, bounce: 0.35 }}
    >
      <motion.div
        className="flyer__pill frame"
        ref={pill}
        animate={{ rotate: [0, -2.6, 1.8, -1.6, 2.4, 0], y: [0, -3, 2, -2, 3, 0] }}
        transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
        style={{ "--glow": passed?.color ?? "#f4f2ff" } as React.CSSProperties}
      >
        {text}
      </motion.div>
    </motion.div>
  );
}
