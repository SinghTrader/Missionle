import type { Metadata } from "next";
import { Sheet } from "@/components/pages/sheet";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Learn how Missionle stores your game progress and handles privacy.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <Sheet title="Privacy" lead="You can play without an account. Your progress stays in your own browser.">
      <div className="prose">
        <p>Last updated <time dateTime="2027-01-02">2 January 2027</time></p>

        <section aria-labelledby="operator">
          <h2 id="operator">Who runs Missionle?</h2>
          <p>Missionle is operated by an individual who is responsible for handling personal data on the site. For privacy questions or requests, email <a href="mailto:supporttraderisland@gmail.com">supporttraderisland@gmail.com</a>.</p>
        </section>

        <section aria-labelledby="game-data">
          <h2 id="game-data">What stays in your browser</h2>
          <p>After every answer, the game saves the mission, your answer and its points in your browser’s local storage, together with your best scores and your settings. It uses them to resume a mission and to work out your streak and statistics. They stay there until you clear this site’s data or your browser removes them.</p>
          <p>You can erase them by clearing the site data for <strong>missionle.app</strong> in your browser settings. That also erases your scores and streak. If local storage is not available, your progress is lost when you close the page.</p>
        </section>

        <section aria-labelledby="crews">
          <h2 id="crews">Comparing with other crews</h2>
          <p>When you finish a daily mission, the game sends three things to our database: a random number that your browser made up, the points for each question, and the answers the game recognised. We use them to show how your score compares and how many players gave the same answer. Words that the game did not recognise are never sent.</p>
          <p>The random number only makes sure that nobody is counted twice. It is not connected to your name, and your answers are added to a total instead of being saved with that number. The number and the score are deleted after about 30 days; the totals remain. Our database is hosted by <a href="https://supabase.com/privacy">Supabase</a>, which receives your IP address when your browser connects to it.</p>
          <p>Do you prefer not to take part? Turn off <strong>Compare with other crews</strong> in the settings, and nothing is sent. Missions from the archive, themes and unlimited missions are never sent.</p>
        </section>

        <section aria-labelledby="sharing">
          <h2 id="sharing">Sharing results</h2>
          <p>When you choose <strong>Copy result</strong> or <strong>Share</strong>, the text contains your mission number, score, rank, a row of symbols and a link to the game. Your answers are not in it. You choose where to share it.</p>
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
      </div>
    </Sheet>
  );
}
