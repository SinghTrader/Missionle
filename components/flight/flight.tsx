"use client";

import { useMotionValue } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import type { Mission } from "@/lib/missions/mission";
import { Countdown } from "./countdown";
import { FlightHud } from "./flight-hud";
import { FlightReport } from "./flight-report";
import { QuestionPanel } from "./question-panel";
import { StarMap, type StarMapHandle } from "./star-map";
import { useFlight } from "./use-flight";

interface FlightProps {
  mission: Mission;
  /** Extra controls under the mission title. */
  hudAction?: ReactNode;
  /** Buttons at the end of the report. */
  reportActions?: ReactNode;
  onChangeTheme?: () => void;
}

/** One playable mission. Give it a new key to start over or switch missions. */
export function Flight({ mission, hudAction, reportActions, onChangeTheme }: FlightProps) {
  const flight = useFlight(mission);
  const heading = useRef<HTMLHeadingElement>(null);
  const map = useRef<StarMapHandle>(null);
  const daily = mission.kind === "daily";

  // The map moves this during a jump. Afterwards it is always the distance of the last stop.
  const reached = flight.path[flight.path.length - 1].distance;
  const distance = useMotionValue(reached);
  useEffect(() => distance.set(reached), [distance, reached]);

  useEffect(() => {
    heading.current?.focus({ preventScroll: !flight.headingFocus.scroll });
  }, [flight.headingFocus]);

  const question = flight.round && (
    <QuestionPanel
      flight={flight}
      round={flight.round}
      rounds={mission.rounds.length}
      headingRef={heading}
      hints={mission.kind === "practice"}
      overlay={daily}
      onChangeTheme={onChangeTheme}
    />
  );

  return (
    <div className="flight" data-done={flight.done}>
      <FlightHud
        title={mission.title}
        rounds={mission.rounds.length}
        step={flight.trail.length}
        distance={distance}
      >
        {daily && <Countdown />}
        {hudAction}
      </FlightHud>

      {/* The daily deck lays the question over the map, so it comes first in reading order. */}
      {daily && question}
      <StarMap
        ref={map}
        seed={mission.seed}
        backdrop={daily ? "calm" : "deep"}
        path={flight.path}
        target={flight.target}
        longest={flight.longest}
        uncharted={flight.uncharted}
        focus={flight.focus}
        onSelect={flight.select}
        onTravel={value => distance.set(value)}
        onArrive={flight.arrive}
      />
      {!daily && question}

      {flight.done && (
        <FlightReport
          mission={mission}
          trail={flight.trail}
          path={flight.path}
          headingRef={heading}
          onSelectStop={index => {
            flight.select(index);
            map.current?.reveal();
          }}
          actions={reportActions}
        />
      )}
    </div>
  );
}
