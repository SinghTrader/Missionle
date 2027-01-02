import type { Metadata } from "next";
import { Archive } from "@/components/pages/archive";
import { Sheet } from "@/components/pages/sheet";

export const metadata: Metadata = {
  title: "Archive",
  description: "Missed a day? Fly any earlier Missionle mission, all the way back to the first one.",
  alternates: { canonical: "/archive" },
};

export default function ArchivePage() {
  return (
    <Sheet title="Archive" lead="Every mission so far. Old missions are for fun and leave your streak alone.">
      <Archive />
    </Sheet>
  );
}
