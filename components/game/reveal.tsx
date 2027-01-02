"use client";

import { motion } from "motion/react";
import { lightYears, lostRemark, type Round } from "@/lib/game/mission";
import { tierFor } from "@/lib/game/tiers";
import { LY_PER_POINT } from "@/lib/world/scale";
import { CountUp } from "../ui/count-up";

interface RevealProps { round: Round; seed: string; last: boolean; onNext: () => void }

const rise = {
  hidden: { opacity: 0, y: 18 },
  shown: { opacity: 1, y: 0, transition: { type: "spring", visualDuration: 0.34, bounce: 0.25 } },
} as const;

export function Reveal({ round, seed, last, onNext }: RevealProps) {
  const tier = tierFor(round.points);
  return (
    <motion.section
      className="reveal"
      style={{ "--glow": tier?.color ?? "#a9adc9" } as React.CSSProperties}
      role="status"
      initial="hidden"
      animate="shown"
      exit={{ opacity: 0, transition: { duration: 0.14 } }}
      transition={{ staggerChildren: 0.09 }}
    >
      <motion.h2
        className="reveal__tier"
        variants={{ hidden: { opacity: 0, scale: 2.2 }, shown: { opacity: 1, scale: 1, transition: { type: "spring", visualDuration: 0.3, bounce: 0.4 } } }}
      >
        {tier?.name ?? "Lost signal"}
      </motion.h2>
      {round.label && <motion.p className="reveal__answer" variants={rise}>“{round.label}”</motion.p>}
      <motion.p className="reveal__points" variants={rise}>
        +<CountUp value={round.points} seconds={0.5} delay={0.15} /> points
        {tier && <small> · {lightYears(round.points * LY_PER_POINT)} ly further</small>}
      </motion.p>
      <motion.p className="reveal__remark" variants={rise}>{tier?.remark ?? lostRemark(seed)}</motion.p>
      <motion.div variants={rise}>
        <button
          className="launch launch--small"
          type="button"
          onPointerDown={event => event.preventDefault()}
          onClick={onNext}
        >
          {last ? "Return to Earth" : "Keep flying"}
        </button>
      </motion.div>
    </motion.section>
  );
}
