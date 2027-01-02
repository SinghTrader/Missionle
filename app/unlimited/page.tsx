import type { Metadata } from "next";
import { Sheet } from "@/components/pages/sheet";
import { Unlimited } from "@/components/pages/unlimited";

export const metadata: Metadata = {
  title: "Unlimited",
  description: "Can’t wait for tomorrow? Fly as many Missionle missions as you like.",
  alternates: { canonical: "/unlimited" },
};

export default function UnlimitedPage() {
  return (
    <Sheet title="Unlimited" lead="A new mission every time, for as long as you have fuel.">
      <Unlimited />
    </Sheet>
  );
}
