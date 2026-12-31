import type { Metadata } from "next";
import { DailyMission } from "@/components/deck/daily-mission";
import { FlightDeck } from "@/components/deck/flight-deck";

export const metadata: Metadata = {
  title: "Today's mission",
  description: "Five questions, five jumps. Fly today's mission and see how far you land from Home Base.",
  alternates: { canonical: "/play" },
};

export default function PlayPage() {
  return (
    <FlightDeck title="Today's mission" variant="daily">
      <DailyMission />
    </FlightDeck>
  );
}
