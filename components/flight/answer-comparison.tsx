import { formatDistance, jumpLength } from "@/lib/missions/engine";
import type { Answer, Round } from "@/lib/missions/types";

function Row({ label, answer }: { label: string; answer: Answer }) {
  return (
    <li className="comparison__row">
      <span>{label}</span>
      <strong>{formatDistance(jumpLength(answer))}</strong>
    </li>
  );
}

function Ranking({ title, answers }: { title: string; answers: Answer[] }) {
  return (
    <section className="comparison__group">
      <h4>{title}</h4>
      <ol>{answers.map(answer => <Row key={answer.id} label={answer.label} answer={answer} />)}</ol>
    </section>
  );
}

export function AnswerComparison({ rounds, trail }: { rounds: Round[]; trail: Answer[] }) {
  return (
    <section className="comparison" aria-label="Answer comparison">
      <h3>Answer comparison</h3>
      <p>Review your answers and compare alternate jumps where available.</p>
      {rounds.map((round, index) => {
        const ranked = [...round.answers].sort((a, b) => jumpLength(b) - jumpLength(a));
        const count = Math.min(3, Math.floor(ranked.length / 2));
        return (
          <details key={round.prompt} open={index === 0}>
            <summary>Round {index + 1} · {round.topic}</summary>
            <div className="comparison__body">
              <p>{round.prompt}</p>
              <ul className="log">
                <Row label={`Your answer · ${trail[index].label}`} answer={trail[index]} />
              </ul>
              {count > 0 && (
                <div className="comparison__groups">
                  <Ranking title="Best answers · longest jumps" answers={ranked.slice(0, count)} />
                  <Ranking title="Lowest-scoring answers · shortest jumps" answers={ranked.slice(-count).reverse()} />
                </div>
              )}
            </div>
          </details>
        );
      })}
    </section>
  );
}
