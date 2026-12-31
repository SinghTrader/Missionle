import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Learn how Missionle stores your game progress and handles privacy.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="privacy">
      <a className="skip" href="#privacy-title">Skip to privacy policy</a>

      <header className="top">
        <div className="wrap bar">
          <Link className="brand" href="/">
            <Image className="privacy__logo" src="/missionle-logo.png" width={31} height={31} alt="" />
            Missionle
          </Link>
          <Link className="privacy__back" href="/">← Back to game</Link>
        </div>
      </header>

      <main className="privacy__page">
        <div className="privacy__header">
          <h1 id="privacy-title" tabIndex={-1}>Privacy</h1>
          <p>Last updated <time dateTime="2026-12-21">21 December 2026</time></p>
          <p>You can play Missionle without an account. Your answers, scores and streaks stay in your browser.</p>
        </div>

        <section aria-labelledby="operator">
          <h2 id="operator">Who runs Missionle?</h2>
          <p>Missionle is operated by an individual who is responsible for handling personal data on the site. For privacy questions or requests, email <a href="mailto:supporttraderisland@gmail.com">supporttraderisland@gmail.com</a>.</p>
        </section>

        <section aria-labelledby="game-data">
          <h2 id="game-data">Game progress</h2>
          <p>When you lock in a pair, the game saves the mission date, your selected answers and the points you earned in your browser’s local storage. It uses those records to resume the mission and calculate your score history and streak. The game keeps them until you clear this site’s data or your browser removes them.</p>
          <p>Missionle does not upload those records. You can erase them by clearing site data for <strong>missionle.app</strong> in your browser settings. This also erases your saved scores and streak on that browser. If local storage is unavailable, progress may be lost when you reload or close the page.</p>
        </section>

        <section aria-labelledby="sharing">
          <h2 id="sharing">Sharing results</h2>
          <p>When you choose <strong>Copy result</strong>, Missionle copies your mission number, score and a link to the game. Your selected answers stay out of the share text. If your browser blocks clipboard access, the game shows the text so you can copy it manually. You choose where to share it.</p>
        </section>

        <section aria-labelledby="ads">
          <h2 id="ads">Advertising and analytics</h2>
          <p>Missionle does not use a separate web analytics service. This section describes how advertising data is handled when Google AdSense is enabled.</p>
          <p>When AdSense runs, your browser may send Google the page URL and your IP address. Google and its advertising partners may place or read cookies and use web beacons, IP addresses or other identifiers to deliver ads, measure ad performance and prevent fraud. Depending on your settings and consent where required, advertisers may use cookies to show personalised ads based on previous visits to Missionle or other websites.</p>
          <p>Where consent is required, the on-site privacy prompt lets you choose which advertising uses to allow. You can also manage or turn off personalised ads from Google in <a href="https://myadcenter.google.com/">My Ad Center</a> and read <a href="https://policies.google.com/technologies/partner-sites?hl=en">how Google uses information from partner sites and apps</a>.</p>
          <p>Links to outside sources open other websites with their own privacy policies.</p>
        </section>

        <section aria-labelledby="email">
          <h2 id="email">If you email us</h2>
          <p>We use your email address and the information you send to respond to your message. We keep correspondence as long as needed to handle your request or meet applicable legal obligations.</p>
        </section>

        <section aria-labelledby="rights">
          <h2 id="rights">Your privacy rights</h2>
          <p>Depending on applicable law, you can ask for access to personal data we hold about you, ask us to correct or delete it, request a copy in a portable format, object to how we use it or ask us to restrict its use. To make a request, email <a href="mailto:supporttraderisland@gmail.com">supporttraderisland@gmail.com</a>.</p>
        </section>
        </main>

      <footer className="footer">
        <div className="wrap bar">
          <Link className="footer__link" href="/">← Back to Missionle</Link>
        </div>
      </footer>
    </div>
  );
}
