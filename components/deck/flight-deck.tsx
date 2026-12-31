"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { StatsButton } from "@/components/site/stats-button";
import { DeckSky } from "./deck-sky";

interface FlightDeckProps {
  title: string;
  /** `daily` is the calm cockpit for today's mission, `deep` the starry one. */
  variant: "daily" | "deep";
  children: ReactNode;
}

export function FlightDeck({ title, variant, children }: FlightDeckProps) {
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      // Escape belongs to the stats dialog while that is open.
      if (document.querySelector("dialog[open]")) return;
      event.preventDefault();
      router.push("/");
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [router]);

  return (
    <div className={`deck deck--${variant}`}>
      {variant === "deep" && <DeckSky />}
      <div className="deck__frame">
        <header className="toolbar">
          <Link className="toolbar__button" href="/">← Return to base</Link>
          <div className="toolbar__brand">
            MISSIONLE
            {variant === "deep" && <span>Flight deck</span>}
          </div>
          <StatsButton className="toolbar__button toolbar__button--end">Flight stats</StatsButton>
        </header>
        <main className="deck__main">
          <h1 className="sr-only">{title}</h1>
          <noscript><p className="panel">Enable JavaScript to launch a mission.</p></noscript>
          {children}
        </main>
      </div>
    </div>
  );
}
