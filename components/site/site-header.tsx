import Link from "next/link";
import { Brand } from "./brand";
import { StatsButton } from "./stats-button";

export function SiteHeader() {
  return (
    <header className="top">
      <div className="wrap bar">
        <Brand />
        <nav className="navigation" aria-label="Main navigation">
          <Link href="/play">Today&apos;s mission</Link>
          <Link href="/#how">How to play</Link>
          <StatsButton className="outline stats-button">
            <span className="stats-icon" aria-hidden="true" />My stats
          </StatsButton>
        </nav>
      </div>
    </header>
  );
}
