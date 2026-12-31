"use client";

import type { ReactNode, RefObject } from "react";
import { formatDistance } from "@/lib/missions/engine";
import type { Mission } from "@/lib/missions/mission";
import type { Answer, Stop } from "@/lib/missions/types";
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
    <article className="panel report" aria-labelledby="report-title">
      <p className="eyebrow"><span aria-hidden="true" /><b>{STATUS[mission.kind]}</b></p>
      <h2 className="report__title" id="report-title" tabIndex={-1} ref={headingRef}>Flight Report</h2>
      <div className="report__metrics">
        <div><span>From Home Base</span><strong>{formatDistance(path[path.length - 1].distance)}</strong></div>
        <div><span>Flight distance</span><strong>{formatDistance(flown)}</strong></div>
      </div>
      <ol className="log" aria-label="Visited destinations">
        {stops.map((stop, index) => {
          const { source, topic, prompt } = mission.rounds[index];
          return (
            <li key={prompt}>
              <button type="button" className="log__stop" onClick={() => onSelectStop(index + 1)}>
                <span>{index + 1} · {stop.label}</span>
                <strong>{formatDistance(stop.jump)}</strong>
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
            </li>
          );
        })}
      </ol>
      <AnswerComparison rounds={mission.rounds} trail={trail} />
      {mission.kind !== "archive" && <ShareActions mission={mission} trail={trail} path={path} />}
      {actions && <div className="report__actions">{actions}</div>}
    </article>
  );
}
