"use client";

import { useSecondsUntilReset } from "@/lib/browser/clock";
import { formatCountdown } from "@/lib/game/calendar";

export function NextMission() {
  const seconds = useSecondsUntilReset();
  return (
    <p className="next">
      Next mission in <b role="timer">{seconds === null ? "--:--:--" : formatCountdown(seconds)}</b>
    </p>
  );
}
