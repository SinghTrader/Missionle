import type { Metadata } from "next";
import { FlightDeck } from "@/components/deck/flight-deck";
import { MissionArchive } from "@/components/deck/mission-archive";

export const metadata: Metadata = {
  title: "Mission Archive",
  description: "Missed a day? Fly any Missionle mission from the past seven days.",
  alternates: { canonical: "/archive" },
};

export default function ArchivePage() {
  return (
    <FlightDeck title="Mission Archive" variant="deep">
      <MissionArchive />
    </FlightDeck>
  );
}
