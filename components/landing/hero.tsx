import Link from "next/link";
import { HeroSky } from "./hero-sky";
import { TodayTag } from "./today-tag";

export function Hero() {
  return (
    <section className="wrap hero" aria-labelledby="title">
      <div className="hero__stage">
        <h1 id="title">A new mission.<br /><em>Every day.</em></h1>
        <p className="hero__lead">Answer five daily trivia questions and chart your own route through space.</p>
        <Link className="launch" id="launch" href="/play">
          Launch mission <span className="launch__arrow" aria-hidden="true">↗</span>
        </Link>
        <TodayTag />
        <div className="hero__links">
          <Link className="hero__link" href="/practice">Practice flight</Link>
          <Link className="hero__link" href="/archive">Mission archive</Link>
          <a className="hero__link" href="#how">Learn the rules</a>
        </div>
        <HeroSky />
      </div>
    </section>
  );
}
