import type { Metadata, Viewport } from "next";
import { Jersey_10, Martian_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Shell } from "@/components/shell";
import { SITE_URL, TAGLINE } from "@/lib/site";
import "@/styles/base.css";
import "@/styles/home.css";
import "@/styles/game.css";
import "@/styles/pages.css";

// Hosted with the site, so the game looks the same on every computer.
const mono = Martian_Mono({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mono" });
const pixel = Jersey_10({ subsets: ["latin"], weight: "400", variable: "--font-pixel" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TAGLINE, template: "%s · Missionle" },
  description:
    "A free daily word game in space. Seven questions, 25 seconds each, and the rarer your answer, the further it flies.",
  icons: { icon: "/missionle-logo.png", apple: "/missionle-logo.png" },
  openGraph: {
    type: "website",
    siteName: "Missionle",
    title: TAGLINE,
    description: "Seven questions. The rarer your answer, the further it flies. How far out can you think?",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#090a1f", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${mono.variable} ${pixel.variable}`}>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
