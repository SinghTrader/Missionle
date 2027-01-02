"use client";

import { type MotionValue, useMotionValueEvent } from "motion/react";
import { useRef } from "react";
import type { Phase } from "@/lib/browser/game";
import { lightYears, type Plan, planTitle, type Round, ROUNDS, totalOf } from "@/lib/game/mission";
import { tierFor } from "@/lib/game/tiers";
import { CountUp } from "../ui/count-up";

interface HudProps {
  plan: Plan;
  distance: MotionValue<number>;
  rounds: Round[];
  index: number;
  phase: Phase;
}

export function Hud({ plan, distance, rounds, index, phase }: HudProps) {
  const meter = useRef<HTMLSpanElement>(null);
  useMotionValueEvent(distance, "change", value => {
    if (meter.current) meter.current.textContent = lightYears(value);
  });
  // The score only moves once the answer has arrived, or it would give the ending away.
  const known = phase === "climb" ? rounds.slice(0, index) : rounds;
  const flying = phase !== "launch";

  return (
    <div className="hud">
      <div className="hud__side">
        <span className="hud__label">Distance</span>
        <span className="hud__value"><span ref={meter}>{lightYears(distance.get())}</span> <small>ly</small></span>
      </div>
      <div className="hud__middle">
        <ol className="steps" aria-hidden="true">
          {Array.from({ length: ROUNDS }, (_, step) => {
            const done = known[step];
            return (
              <li
                key={step}
                data-now={flying && step === index}
                style={done && { background: tierFor(done.points)?.color ?? "#3a3656" }}
              />
            );
          })}
        </ol>
        <span className="hud__label">{flying ? `Question ${index + 1} of ${ROUNDS}` : planTitle(plan)}</span>
      </div>
      <div className="hud__side hud__side--right">
        <span className="hud__label">Score</span>
        <span className="hud__value"><CountUp value={totalOf(known)} seconds={0.7} /></span>
      </div>
    </div>
  );
}
