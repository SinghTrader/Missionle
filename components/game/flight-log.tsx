"use client";

import { motion } from "motion/react";
import type { Round } from "@/lib/game/mission";
import { tierFor } from "@/lib/game/tiers";
import { TierIcon } from "../ui/art";

/** Seven launches next to each other: the rarer the answer, the higher it got. */
export function FlightLog({ rounds }: { rounds: Round[] }) {
  return (
    <ol className="log">
      {rounds.map((round, index) => {
        const tier = tierFor(round.points);
        return (
          <li key={index} style={{ "--glow": tier?.color ?? "#5d5880" } as React.CSSProperties}>
            <span className="sr-only">Question {index + 1}: {round.points} points, {tier?.name ?? "lost signal"}.</span>
            <motion.div
              className="log__trail"
              aria-hidden="true"
              initial={{ height: "0%" }}
              animate={{ height: `${round.points}%` }}
              transition={{ delay: 1 + index * 0.1, duration: 0.5 + round.points / 130, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="log__top">{tier ? <TierIcon tier={tier.id} /> : <b>×</b>}</div>
            </motion.div>
            <span className="log__points" aria-hidden="true">{round.points}</span>
          </li>
        );
      })}
    </ol>
  );
}
