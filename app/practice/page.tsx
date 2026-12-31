import type { Metadata } from "next";
import { FlightDeck } from "@/components/deck/flight-deck";
import { PracticeFlight } from "@/components/deck/practice-flight";

export const metadata: Metadata = {
  title: "Practice flight",
  description: "Pick a theme and launch a three-question practice flight, as often as you like.",
  alternates: { canonical: "/practice" },
};

export default function PracticePage() {
  return (
    <FlightDeck title="Practice flight" variant="deep">
      <PracticeFlight />
    </FlightDeck>
  );
}
