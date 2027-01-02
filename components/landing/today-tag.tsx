"use client";

import { Countdown } from "@/components/flight/countdown";
import { useToday } from "@/lib/browser/clock";
import { missionNumber } from "@/lib/missions/calendar";

export function TodayTag() {
  const today = useToday();
  return (
    <p className="today">
      <strong>Mission #{today === null ? "—" : missionNumber(today)}</strong>
      <Countdown />
    </p>
  );
}
