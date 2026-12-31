"use client";

import { useSecondsUntilReset } from "@/lib/browser/clock";
import { formatCountdown } from "@/lib/missions/calendar";

export function Countdown() {
  const seconds = useSecondsUntilReset();
  return (
    <span>
      Next mission in{" "}
      {seconds === null ? "—" : <time dateTime={`PT${seconds}S`}>{formatCountdown(seconds)}</time>}
    </span>
  );
}
