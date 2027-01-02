"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Flight } from "@/components/flight/flight";
import { useToday } from "@/lib/browser/clock";
import { readTrail } from "@/lib/browser/storage";
import { formatWeekday, isoDate, LAUNCH_DAY, missionNumber } from "@/lib/missions/calendar";
import { DAILY_ROUNDS, finalDistance, formatDistance } from "@/lib/missions/engine";
import { loggedMission, type LoggedMission } from "@/lib/missions/mission";
import { GLIDE } from "@/lib/motion";
import { LoadingPanel } from "./loading-panel";

const ARCHIVE_DAYS = 7;

const TodayLink = () => (
  <Link className="outline" href="/play">Today&apos;s mission <span aria-hidden="true">↗</span></Link>
);

export function MissionArchive() {
  const today = useToday();
  const [mission, setMission] = useState<LoggedMission | null>(null);

  if (today === null) return <LoadingPanel />;
  if (!mission) return <MissionList today={today} onPick={day => setMission(loggedMission("archive", day))} />;

  const back = () => setMission(null);
  return (
    <Flight
      key={mission.day}
      mission={mission}
      hudAction={
        <button type="button" className="outline hud__back" onClick={back}>
          <span aria-hidden="true">←</span> Mission archive
        </button>
      }
      reportActions={
        <>
          <button type="button" className="button" onClick={back}>
            <span aria-hidden="true">←</span> Back to archive
          </button>
          <TodayLink />
        </>
      }
    />
  );
}

function MissionList({ today, onPick }: { today: number; onPick: (day: number) => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const count = Math.min(ARCHIVE_DAYS, Math.max(0, today - LAUNCH_DAY));
  const days = Array.from({ length: count }, (_, index) => today - index - 1);

  return (
    <section className="panel" aria-labelledby="archive-title">
      <div className="archive__header">
        <div className="picker__header">
          <h2 id="archive-title" tabIndex={-1} ref={heading}>Mission Archive</h2>
          <p>Fly a mission from the past seven days.</p>
        </div>
        <TodayLink />
      </div>
      {days.length === 0 && <p>Earlier missions will appear here after the next daily reset.</p>}
      <ol className="archive__list" aria-label="Previous missions">
        {days.map((day, index) => <MissionRow key={day} day={day} index={index} onPick={() => onPick(day)} />)}
      </ol>
    </section>
  );
}

function MissionRow({ day, index, onPick }: { day: number; index: number; onPick: () => void }) {
  const trail = readTrail("archive", day);
  const title = `Mission #${missionNumber(day)}`;
  const row = trail.length === DAILY_ROUNDS
    ? {
        state: "complete", status: "Completed", action: "View report",
        detail: `${formatDistance(finalDistance(trail))} from Home Base`,
      }
    : trail.length > 0
      ? {
          state: "active", status: "In progress", action: "Resume mission",
          detail: `${trail.length} of ${DAILY_ROUNDS} jumps`,
        }
      : { state: "new", status: "Unplayed", action: "Launch mission", detail: null };

  return (
    <motion.li
      className={`mission-row mission-row--${row.state}`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45, delay: index * 0.045, ease: GLIDE }}
    >
      <div className="mission-row__title">
        <time dateTime={isoDate(day)}>{formatWeekday(day)}</time>
        <span>{title}</span>
      </div>
      <div className="mission-row__status">
        <strong>{row.status}</strong>
        {row.detail && <span>{row.detail}</span>}
      </div>
      <div className="mission-row__jumps" aria-hidden="true">
        {Array.from({ length: DAILY_ROUNDS }, (_, jump) => <i key={jump} data-flown={jump < trail.length} />)}
      </div>
      <button
        type="button"
        className={row.state === "complete" ? "outline" : "button"}
        aria-label={`${row.action} for ${title}`}
        onClick={onPick}
      >
        {row.action}
      </button>
    </motion.li>
  );
}
