import { lightYears, type Round } from "@/lib/game/mission";
import { tierFor, TIERS } from "@/lib/game/tiers";
import type { Prompt } from "@/lib/game/types";
import { TierIcon } from "../ui/art";

interface ManifestProps {
  prompts: Prompt[];
  rounds: Round[];
  /** How many other players gave the same answer, or null when that is not known. */
  picks: number[] | null;
}

function others(count: number): string {
  if (count === 0) return "nobody else said this today";
  return count === 1 ? "1 other player said this" : `${lightYears(count)} other players said this`;
}

export function Manifest({ prompts, rounds, picks }: ManifestProps) {
  return (
    <div className="manifest">
      {rounds.map((round, index) => {
        const prompt = prompts[index];
        const tier = tierFor(round.points);
        if (!prompt) return null;
        return (
          <details key={index} style={{ "--glow": tier?.color ?? "#8a84ad" } as React.CSSProperties}>
            <summary>
              <span className="manifest__icon">{tier ? <TierIcon tier={tier.id} /> : <b aria-hidden="true">×</b>}</span>
              <span className="manifest__text">
                <small>{prompt.text}</small>
                <strong>{round.label || "No answer"}</strong>
                {picks && round.answer && <em>{others(picks[index] ?? 0)}</em>}
              </span>
              <span className="manifest__points">+{round.points}</span>
            </summary>
            <dl>
              {TIERS.toReversed().map(({ id, name, points, color }) => (
                <div key={id} style={{ "--glow": color } as React.CSSProperties}>
                  <dt>{name} <b>{points}</b></dt>
                  <dd>
                    {prompt.answers.filter(answer => answer.points === points).map((answer, place, list) => (
                      <span key={answer.id}>
                        {answer.id === round.answer ? <mark>{answer.label}</mark> : answer.label}
                        {place < list.length - 1 && ", "}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        );
      })}
    </div>
  );
}
