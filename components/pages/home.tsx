"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useToday } from "@/lib/browser/clock";
import { useStats } from "@/lib/browser/logbook";
import { world } from "@/lib/world/world";
import { formatDay, missionNumber } from "@/lib/game/calendar";
import { isOver, totalOf } from "@/lib/game/mission";
import { HowToPlay } from "../how-to-play";
import { NextMission } from "../next-mission";
import { usePlay } from "../shell";
import { Planet } from "../ui/art";
import { Icon } from "../ui/icon";
import { Modal } from "../ui/modal";

/** Addresses from before the game had its own pages, like "/?mode=practice#play". */
const OLD_MODES: Record<string, string> = { practice: "/unlimited", archive: "/archive" };

export function Home() {
  const router = useRouter();
  const { play } = usePlay();
  const today = useToday();
  const stats = useStats();
  const [help, setHelp] = useState(false);
  const deck = useRef<HTMLDivElement>(null);

  // On a low screen the rocket has to stand between the title and the buttons.
  useEffect(() => {
    if (!deck.current) return;
    const observer = new ResizeObserver(() => {
      if (!deck.current) return;
      const { offsetTop, offsetLeft, offsetWidth } = deck.current;
      // On a phone on its side the buttons are next to the rocket.
      world.setGround(offsetLeft > offsetWidth ? Infinity : offsetTop);
    });
    observer.observe(deck.current);
    observer.observe(document.documentElement);
    if (deck.current.parentElement) observer.observe(deck.current.parentElement);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const page = OLD_MODES[new URLSearchParams(window.location.search).get("mode") ?? ""];
    if (page) router.replace(page);
  }, [router]);

  const flight = stats?.today;
  const done = flight && isOver(flight.rounds);
  const started = flight && !done && (flight.rounds.length > 0 || flight.deadline !== undefined);
  const start = () => { if (today !== null) play({ mode: "daily", day: today }); };

  return (
    <main className="home">
      <header className="home__head">
        <h1 className="title" aria-label="Missionle">
          <span aria-hidden="true" data-text="MISSI">MISSI</span>
          <Planet className="title__planet" color="#855ae0" kind="gas" />
          <span aria-hidden="true" data-text="NLE">NLE</span>
        </h1>
        <p className="home__tag">How far out can you think?</p>
        <p className="home__rules">
          <span>7 questions · 25 seconds each</span> <i aria-hidden="true">·</i> <span>rarer answers fly further</span>
        </p>
        <button className="home__help" type="button" aria-haspopup="dialog" onClick={() => setHelp(true)}>
          <Icon name="help" size={15} /> How to play
        </button>
      </header>

      <div className="home__deck" ref={deck}>
        <button className="launch launch--big" type="button" onClick={start} disabled={today === null}>
          {done ? "See your result" : started ? "Resume mission" : "Begin launch"}
        </button>
        {done
          ? <div className="home__done"><p>Today: <b>{totalOf(flight.rounds)} points</b></p><NextMission /></div>
          : (
            <p className="home__mission">
              {today === null ? "Today’s mission" : <>Mission #{missionNumber(today)} · {formatDay(today)}</>}
            </p>
          )}
        <nav className="chips" aria-label="More missions">
          <Link href="/archive"><Icon name="archive" size={16} /> Archive</Link>
          <Link href="/themes"><Icon name="themes" size={16} /> Themes</Link>
          <Link href="/unlimited"><Icon name="unlimited" size={16} /> Unlimited</Link>
        </nav>
      </div>

      <Modal title="How to play" open={help} onClose={() => setHelp(false)}><HowToPlay /></Modal>
    </main>
  );
}
