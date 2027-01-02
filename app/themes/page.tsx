import type { Metadata } from "next";
import { Sheet } from "@/components/pages/sheet";
import { Themes } from "@/components/pages/themes";

export const metadata: Metadata = {
  title: "Themes",
  description: "Pick a planet and answer seven questions about one subject: food, nature, films, sport and more.",
  alternates: { canonical: "/themes" },
};

export default function ThemesPage() {
  return (
    <Sheet title="Themes" lead="Pick a planet. Seven questions about one subject, different every time.">
      <Themes />
    </Sheet>
  );
}
