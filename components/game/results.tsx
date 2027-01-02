"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { compareFlight, type Crew } from "@/lib/browser/crew";
import { useStats } from "@/lib/browser/logbook";
import { getSettings } from "@/lib/browser/settings";
import { sound } from "@/lib/browser/sound";
import { currentDay } from "@/lib/game/calendar";
import { distanceOf, lightYears, type Plan, planTitle, type Round, ROUNDS, totalOf } from "@/lib/game/mission";
import { RANKS, rankFor } from "@/lib/game/tiers";
import type { Prompt } from "@/lib/game/types";
import { hash } from "@/lib/hash";
import { LogbookNumbers } from "../logbook";
import { NextMission } from "../next-mission";
import { usePlay } from "../shell";
import { CountUp } from "../ui/count-up";
import { Icon } from "../ui/icon";
import { CrewChart } from "./crew-chart";
import { FlightLog } from "./flight-log";
import { Manifest } from "./manifest";
import { ShareButtons } from "./share-buttons";

interface ResultsProps { plan: Plan; rounds: Round[]; prompts: Prompt[] | null }

const block = {
  hidden: { opacity: 0, y: 34 },
  shown: { opacity: 1, y: 0, transition: { type: "spring", visualDuration: 0.5, bounce: 0.15 } },
} as const;

/** How other players did today. Undefined while it is being looked up. */
function useCrew(plan: Plan, rounds: Round[]): Crew | null | undefined {
  const day = plan.mode === "daily" && plan.day === currentDay() ? plan.day : null;
  const [crew, setCrew] = useState<Crew | null | undefined>(() =>
    day !== null && getSettings().compare ? undefined : null);
  useEffect(() => {
    if (day === null || !getSettings().compare) return;
    let gone = false;
    void compareFlight(day, rounds).then(found => { if (!gone) setCrew(found); });
    return () => { gone = true; };
  }, [day, rounds]);
  return crew;
}

export function Results({ plan, rounds, prompts }: ResultsProps) {
  const { play, stop } = usePlay();
  const crew = useCrew(plan, rounds);
  const stats = useStats();
  const title = useRef<HTMLHeadingElement>(null);
  const score = totalOf(rounds);
  const rank = rankFor(score);
  const daily = plan.mode === "daily";

  useEffect(() => {
    // The camera travels back to Earth behind the result, so it starts at the top.
    window.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }, []);

  const again = () => {
    sound.click();
    const seed = String(hash(`${Date.now()}`));
    play(plan.mode === "theme" ? { ...plan, seed } : { mode: "unlimited", seed });
  };

  return (
    <motion.main
      className="results"
      data-solid
      initial="hidden"
      animate="shown"
      transition={{ delayChildren: 0.5, staggerChildren: 0.13 }}
    >
      <motion.header className="results__head" variants={block}>
        <p className="results__brand">
          <Image src="/missionle-logo.png" width={58} height={58} alt="" />
          Missionle
        </p>
        <h1 ref={title} tabIndex={-1}>{planTitle(plan)} complete</h1>
        <p className="results__score"><CountUp value={score} seconds={1.5} delay={0.9} /><small>points</small></p>
        <p className="results__distance">You made it <b>{lightYears(distanceOf(rounds))} light‑years</b> from home.</p>
        {crew === undefined && <p className="results__others">looking for other crews…</p>}
        {crew && <CrewChart crew={crew} score={score} />}
      </motion.header>

      <motion.section variants={block} aria-labelledby="log">
        <h2 id="log">Flight log</h2>
        <FlightLog rounds={rounds} />
      </motion.section>

      <motion.section variants={block} aria-labelledby="rank">
        <h2 id="rank">Your rank</h2>
        <ol className="ranks">
          {RANKS.map((item, index) => (
            <li key={item.name} data-you={item === rank}>
              <b>{item.name}</b>
              <span>{index + 1 < RANKS.length ? `${item.from}–${RANKS[index + 1].from - 1}` : `${item.from}+`}</span>
            </li>
          ))}
        </ol>
        <p className="ranks__remark">{rank.remark}</p>
      </motion.section>

      <motion.section variants={block} aria-label="What next">
        <ShareButtons plan={plan} rounds={rounds} />
        <div className="results__next">
          <button className="button" type="button" onClick={again}>
            <Icon name="unlimited" size={18} /> {plan.mode === "theme" ? "Fly again" : "Keep flying"}
          </button>
          <Link className="button" href="/themes" onClick={stop}><Icon name="themes" size={18} /> Themes</Link>
          <Link className="button" href="/archive" onClick={stop}><Icon name="archive" size={18} /> Archive</Link>
        </div>
      </motion.section>

      <motion.section variants={block} aria-labelledby="manifest">
        <h2 id="manifest">What you launched</h2>
        <p className="results__hint">Open a question to see everything you could have said.</p>
        {prompts
          ? <Manifest prompts={prompts} rounds={rounds} picks={crew && crew.players > 1 ? crew.picks : null} />
          : <p className="results__hint">Unpacking the answers…</p>}
      </motion.section>

      {daily && stats && (
        <motion.section variants={block} aria-labelledby="logbook">
          <h2 id="logbook">Logbook</h2>
          <LogbookNumbers stats={stats} />
          <NextMission />
        </motion.section>
      )}

      <motion.footer className="results__foot" variants={block}>
        <Link className="button" href="/" onClick={stop}><Icon name="rocket" size={18} /> Back to the launch pad</Link>
        <p>
          Did we miss a good answer?{" "}
          <a href={`mailto:supporttraderisland@gmail.com?subject=${encodeURIComponent(`Missionle: a missing answer (${planTitle(plan)})`)}`}>Tell us</a>
        </p>
      </motion.footer>
      <span className="sr-only">{rounds.length} of {ROUNDS} questions flown.</span>
    </motion.main>
  );
}
