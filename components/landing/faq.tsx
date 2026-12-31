const QUESTIONS = [
  {
    question: "What topics come up?",
    answer: "Expect five questions across topics such as geography, sport, film, science, words and numbers.",
  },
  {
    question: "How is distance calculated?",
    answer: "Your result is the straight-line distance from Home Base to your final destination. Each answer sets a fixed jump length and bearing from your current position. Jump lengths use fixed answer tiers and are expressed in in-game light-years.",
  },
  {
    question: "When does the daily mission reset?",
    answer: "Everyone gets the same five questions at midnight UTC. The countdown shows how long you have left to finish.",
  },
  {
    question: "Can I come back later?",
    answer: "Your locked-in daily answers and stats are saved in this browser when storage is available. You can resume the same daily mission until the next reset.",
  },
];

export function Faq() {
  return (
    <section className="wrap faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Quick answers</h2>
      <div>
        {QUESTIONS.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
