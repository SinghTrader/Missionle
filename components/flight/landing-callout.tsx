"use client";

import { AnimatePresence, motion } from "motion/react";
import type { CSSProperties } from "react";
import { formatDistance } from "@/lib/missions/engine";
import { GLIDE, SETTLE } from "@/lib/motion";

export interface Landing {
  x: number;
  y: number;
  jump: number;
  longest: boolean;
}

/** Calls out the jump at the spot where the ship lands. The status line says the same to screen readers. */
export function LandingCallout({ landing }: { landing: Landing | null }) {
  return (
    <AnimatePresence>
      {landing && (
        <div
          key="landing"
          className="callout"
          style={{ "--x": `${landing.x}px`, "--y": `${landing.y}px` } as CSSProperties}
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: SETTLE }}
            exit={{ opacity: 0, y: -18, transition: { duration: 0.25, ease: GLIDE } }}
          >
            <strong>+{formatDistance(landing.jump)}</strong>
            {landing.longest && <span>Longest jump!</span>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
