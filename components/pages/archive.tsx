"use client";

import { useState } from "react";
import { useToday } from "@/lib/browser/clock";
import { useStats } from "@/lib/browser/logbook";
import { formatWeekday, LAUNCH_DAY, missionNumber } from "@/lib/game/calendar";
import { rankFor } from "@/lib/game/tiers";
import { usePlay } from "../shell";

const PAGE = 60;

export function Archive() {
  const { play } = usePlay();
  const today = useToday();
  const stats = useStats();
  const [shown, setShown] = useState(PAGE);
  if (today === null || !stats) return <p className="sheet__lead">Opening the archive…</p>;

  const count = today - LAUNCH_DAY;
  return (
    <>
      <ol className="days">
        {Array.from({ length: Math.min(count, shown) }, (_, index) => {
          const day = today - 1 - index;
          const onTime = stats.scores.get(day);
          const score = onTime ?? stats.archive.get(day);
          return (
            <li key={day}>
              <button
                type="button"
                data-done={score !== undefined}
                onClick={() => play({ mode: onTime === undefined ? "archive" : "daily", day })}
              >
                <b>#{missionNumber(day)}</b>
                <span>{formatWeekday(day)}</span>
                <em>{score === undefined ? "not flown" : `${score} · ${rankFor(score).name}`}</em>
              </button>
            </li>
          );
        })}
      </ol>
      {count > shown && (
        <button className="button" type="button" onClick={() => setShown(shown + PAGE)}>Show older missions</button>
      )}
    </>
  );
}
