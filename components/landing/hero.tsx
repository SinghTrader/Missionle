import Link from "next/link";

export function Hero() {
  return (
    <section className="wrap hero" aria-labelledby="title">
      <div className="hero__stage">
        <p className="eyebrow"><span aria-hidden="true" />The daily space quiz</p>
        <h1 id="title">A new mission.<br /><em>Every day.</em></h1>
        <p className="hero__lead">Answer five daily trivia questions and chart your own route through space.</p>
        <Link className="launch" id="launch" href="/play">
          Launch mission <span className="launch__arrow" aria-hidden="true">↗</span>
        </Link>
        <div>
          <Link className="hero__link" href="/practice">Practice flight <span aria-hidden="true">↗</span></Link>
          <Link className="hero__link" href="/archive">Mission archive <span aria-hidden="true">↗</span></Link>
          <a className="hero__link" href="#how">Learn the rules <span aria-hidden="true">↘</span></a>
        </div>
        <div className="art" aria-hidden="true">
          <div className="art__stars" />
          <div className="art__axis" />
          <div className="orbit orbit--wide" />
          <div className="orbit orbit--narrow" />
          <div className="orbit orbit--cross" />
          <div className="planet planet--purple" />
          <div className="planet planet--mint" />
          <i className="spark spark--one">+</i>
          <i className="spark spark--two">+</i>
          <i className="spark spark--three">+</i>
        </div>
      </div>
    </section>
  );
}
