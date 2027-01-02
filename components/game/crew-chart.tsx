"use client";

import { motion } from "motion/react";
import type { Crew } from "@/lib/browser/crew";

/** With fewer players than this, a percentage says nothing. */
const ENOUGH = 10;

/** Where your score falls between everybody else's. Only ever shows real players. */
export function CrewChart({ crew, score }: { crew: Crew; score: number }) {
  const others = crew.players - 1;
  if (others < ENOUGH || crew.better === null) {
    return (
      <p className="results__others">
        {others < 1 ? "You are the first crew to come back today." : `You are crew number ${crew.players} to come back today.`}
      </p>
    );
  }
  const most = Math.max(...crew.histogram, 1);
  const yours = Math.min(crew.histogram.length - 1, Math.floor(score / 50));
  return (
    <figure className="crew">
      <div className="crew__bars" aria-hidden="true">
        {crew.histogram.map((players, index) => (
          <motion.i
            key={index}
            data-you={index === yours}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: 0.9 + index * 0.04, duration: 0.4 }}
            style={{ height: `${4 + (players / most) * 96}%` }}
          />
        ))}
      </div>
      <figcaption>Further than <b>{crew.better}%</b> of today’s crews</figcaption>
    </figure>
  );
}
