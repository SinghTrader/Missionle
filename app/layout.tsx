import type { Metadata, Viewport } from "next";
import { Martian_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { MotionRoot } from "@/components/motion/motion-root";
import { SITE_URL, TAGLINE } from "@/lib/site";
import "@/styles/base.css";
import "@/styles/landing.css";
import "@/styles/deck.css";
import "@/styles/flight.css";
import "@/styles/pickers.css";
import "@/styles/privacy.css";

// Hosted with the site, so the game looks the same on every computer.
const mono = Martian_Mono({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TAGLINE, template: "%s · Missionle" },
  description:
    "Missionle is a free daily space quiz. Answer five questions and see how far your ship can travel from Home Base.",
  icons: { icon: "/missionle-logo.png" },
  openGraph: {
    type: "website",
    siteName: "Missionle",
    title: TAGLINE,
    description: "Five questions, five jumps. How far from Home Base can you land?",
  },
};

export const viewport: Viewport = { themeColor: "#0c0d15" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={mono.variable}>
      <body><MotionRoot>{children}</MotionRoot></body>
    </html>
  );
}
