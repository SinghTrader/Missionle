"use client";

import { useMemo } from "react";
import { Flight } from "@/components/flight/flight";
import { useToday } from "@/lib/browser/clock";
import { loggedMission } from "@/lib/missions/mission";
import { LoadingPanel } from "./loading-panel";

export function DailyMission() {
  const today = useToday();
  const mission = useMemo(() => (today === null ? null : loggedMission("daily", today)), [today]);

  // The key swaps in the new mission at midnight UTC, even with the page left open.
  return mission ? <Flight key={mission.day} mission={mission} /> : <LoadingPanel />;
}
