const STEPS = [
  {
    icon: "pair",
    title: "Plot a destination",
    text: "Type one valid answer to reveal its destination. You can try again if your answer doesn’t fit.",
  },
  {
    icon: "span",
    title: "Make the jump",
    text: "Every answer has a fixed course and jump length. Less obvious answers can make longer jumps.",
  },
  {
    icon: "track",
    title: "Finish the five",
    text: "After five jumps, see how far you landed from Home Base and share a spoiler-free Flight Report.",
  },
];

export function HowToPlay() {
  return (
    <section className="wrap guide" id="how" aria-labelledby="how-title">
      <h2 id="how-title">How to play</h2>
      <div className="guide__steps">
        {STEPS.map(({ icon, title, text }) => (
          <article key={title}>
            <span className={`step-icon step-icon--${icon}`} aria-hidden="true" />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
