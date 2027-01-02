import { RANKS, TIERS } from "@/lib/game/tiers";
import { TierIcon } from "./ui/art";

export function HowToPlay() {
  return (
    <div className="guide">
      <ol className="guide__steps">
        <li>You get <b>7 questions</b>, like “Name a type of pasta”. Lots of answers are right.</li>
        <li>Type <b>one answer</b> within <b>25 seconds</b>. It becomes your rocket.</li>
        <li>The <b>rarer</b> your answer, the <b>further</b> it flies. Spaghetti falls back as space junk. Su filindeu goes supernova.</li>
        <li>Every point is 10 light‑years. A perfect mission ends 7,000 light‑years from home.</li>
      </ol>
      <ul className="guide__tiers">
        {TIERS.map(tier => (
          <li key={tier.id} style={{ "--glow": tier.color } as React.CSSProperties}>
            <TierIcon tier={tier.id} />
            <b>{tier.name}</b>
            <span>{tier.points}</span>
          </li>
        ))}
      </ul>
      <h3>Good to know</h3>
      <ul className="guide__notes">
        <li>A typo is fine. We ask whether you meant something else, and it costs nothing but time.</li>
        <li>Wrong answers cost nothing either. Keep trying until the clock runs out.</li>
        <li>A word that is still in the box when time is up is launched for you.</li>
        <li>Everybody gets the same mission. A new one starts every day at midnight UTC.</li>
        <li>Ranks: {RANKS.map(rank => `${rank.name} ${rank.from}+`).join(", ")}.</li>
      </ul>
    </div>
  );
}
