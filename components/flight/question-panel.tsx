"use client";

import { animate, motion, useReducedMotion, type Variants } from "motion/react";
import { useEffect, useRef, type RefObject } from "react";
import type { Round } from "@/lib/missions/types";
import { GLIDE, SETTLE } from "@/lib/motion";
import type { FlightController } from "./use-flight";

/** Where a part goes during a jump. Over the map it clears the view, next to the map it only dims. */
const away = (y: number) => (overlay: boolean) => ({
  opacity: overlay ? 0 : 0.2,
  y: overlay ? y : 0,
  transition: { duration: 0.22, ease: "easeIn" as const },
});

const fromAbove: Variants = {
  away: away(-22),
  here: { opacity: 1, y: 0, transition: SETTLE },
};
const fromBelow: Variants = {
  away: away(22),
  here: { opacity: 1, y: 0, transition: { ...SETTLE, delay: 0.09 } },
};

interface QuestionPanelProps {
  flight: FlightController;
  round: Round;
  rounds: number;
  headingRef: RefObject<HTMLHeadingElement | null>;
  hints: boolean;
  /** The panel floats on top of the map. */
  overlay: boolean;
  onChangeTheme?: () => void;
}

export function QuestionPanel({
  flight, round, rounds, headingRef, hints, overlay, onChangeTheme,
}: QuestionPanelProps) {
  const input = useRef<HTMLInputElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    if (!flight.misses || still || !input.current) return;
    const shake = animate(input.current, { x: [0, -9, 8, -6, 4, 0] }, { duration: 0.38 });
    return () => shake.complete();
  }, [flight.misses, still]);

  return (
    <motion.article
      className="panel question"
      aria-labelledby="question-title"
      initial="away"
      animate={flight.target ? "away" : "here"}
    >
      <motion.div className="question__meta" variants={fromAbove} custom={overlay}>
        <span className="question__topic">{round.topic}</span>
        <span>Round {flight.trail.length + 1} / {rounds}</span>
        {onChangeTheme && (
          <button type="button" className="outline change-theme" onClick={onChangeTheme}>
            <span aria-hidden="true">⇄</span> Change theme
          </button>
        )}
      </motion.div>
      <motion.h2
        className="question__title"
        id="question-title"
        tabIndex={-1}
        ref={headingRef}
        variants={fromAbove}
        custom={overlay}
      >
        {round.prompt}
      </motion.h2>
      <motion.form
        className="answer"
        variants={fromBelow}
        custom={overlay}
        onSubmit={event => {
          event.preventDefault();
          flight.submit();
        }}
      >
        <label className="sr-only" htmlFor="answer">Your answer</label>
        <input
          ref={input}
          id="answer"
          name="answer"
          type="text"
          required
          maxLength={100}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="Type your answer…"
          aria-describedby="feedback"
          aria-invalid={flight.invalid || undefined}
          disabled={flight.busy}
          value={flight.draft}
          onChange={event => flight.type(event.target.value)}
        />
        <button type="submit" className="button" disabled={flight.busy}>
          Confirm &amp; launch <span aria-hidden="true">→</span>
        </button>
      </motion.form>
      <div className="question__feedback">
        <p id="feedback" role="status">
          {flight.feedback && (
            <motion.span
              key={`${flight.misses}:${flight.feedback}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: GLIDE }}
            >
              {flight.feedback}
            </motion.span>
          )}
        </p>
        {flight.suggestion && (
          <button type="button" className="text-button" onClick={flight.acceptSuggestion}>
            Use this answer &amp; launch
          </button>
        )}
        {hints && !flight.busy && (
          <button type="button" className="text-button" onClick={flight.askHint}>Need a hint?</button>
        )}
      </div>
    </motion.article>
  );
}
