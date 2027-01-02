"use client";

import { motion } from "motion/react";
import type { ReactNode, RefObject } from "react";
import { CountUp } from "@/components/motion/count-up";
import { PixelPlanet } from "@/components/motion/pixel-planet";
import { STOP_COLORS } from "@/lib/map/paint";
import { formatDistance, MAX_JUMP } from "@/lib/missions/engine";
import type { Mission } from "@/lib/missions/mission";
import type { Answer, Stop } from "@/lib/missions/types";
import { GLIDE, SETTLE } from "@/lib/motion";
import { AnswerComparison } from "./answer-comparison";
import { ShareActions } from "./share-actions";

const STATUS: Record<Mission["kind"], string> = {
  daily: "Mission complete",
  practice: "Practice complete",
  archive: "Archive mission complete",
};

interface FlightReportProps {
  mission: Mission;
  trail: Answer[];
  path: Stop[];
  headingRef: RefObject<HTMLHeadingElement | null>;
  onSelectStop: (index: number) => void;
  actions?: ReactNode;
}

export function FlightReport({ mission, trail, path, headingRef, onSelectStop, actions }: FlightReportProps) {
  const stops = path.slice(1);
  const flown = stops.reduce((sum, stop) => sum + stop.jump, 0);

  return (
    <motion.article
      className="panel report"
      aria-labelledby="report-title"
      initial={{ opacity: 0, y: 36 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SETTLE, delay: 0.15 }}
    >
      <p className="eyebrow"><span aria-hidden="true" /><b>{STATUS[mission.kind]}</b></p>
      <h2 className="report__title" id="report-title" tabIndex={-1} ref={headingRef}>Flight Report</h2>
      <div className="report__metrics">
        <div><span>From Home Base</span><strong><CountUp value={path[path.length - 1].distance} delay={0.35} /></strong></div>
        <div><span>Flight distance</span><strong><CountUp value={flown} delay={0.35} /></strong></div>
      </div>
      <ol className="log" aria-label="Visited destinations">
        {stops.map((stop, index) => {
          const { source, topic, prompt } = mission.rounds[index];
          return (
            <motion.li
              key={prompt}
              initial={{ opacity: 0, x: -18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.4 + index * 0.08, ease: GLIDE }}
            >
              <PixelPlanet className="log__planet" color={STOP_COLORS[index + 1]} detail={24} />
              <button type="button" className="log__stop" onClick={() => onSelectStop(index + 1)}>
                <span>{index + 1} · {stop.label}</span>
                <strong>{formatDistance(stop.jump)}</strong>
                <motion.i
                  className="log__bar"
                  style={{ width: `${(stop.jump / MAX_JUMP) * 100}%`, backgroundColor: STOP_COLORS[index + 1] }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.5 + index * 0.08, ease: GLIDE }}
                />
              </button>
              {source && (
                <a
                  className="log__source"
                  href={source}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Source for ${topic}`}
                >
                  Source
                </a>
              )}
            </motion.li>
          );
        })}
      </ol>
      <AnswerComparison rounds={mission.rounds} trail={trail} />
      {mission.kind !== "archive" && <ShareActions mission={mission} trail={trail} path={path} />}
      {actions && <div className="report__actions">{actions}</div>}
    </motion.article>
  );
}
