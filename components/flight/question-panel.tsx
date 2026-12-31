"use client";

import type { RefObject } from "react";
import type { Round } from "@/lib/missions/types";
import type { FlightController } from "./use-flight";

interface QuestionPanelProps {
  flight: FlightController;
  round: Round;
  rounds: number;
  headingRef: RefObject<HTMLHeadingElement | null>;
  hints: boolean;
  onChangeTheme?: () => void;
}

export function QuestionPanel({ flight, round, rounds, headingRef, hints, onChangeTheme }: QuestionPanelProps) {
  return (
    <article className="panel question" aria-labelledby="question-title">
      <div className="question__meta">
        <span className="question__topic">{round.topic}</span>
        <span>Round {flight.trail.length + 1} / {rounds}</span>
        {onChangeTheme && (
          <button type="button" className="outline change-theme" onClick={onChangeTheme}>
            <span aria-hidden="true">⇄</span> Change theme
          </button>
        )}
      </div>
      <h2 className="question__title" id="question-title" tabIndex={-1} ref={headingRef}>{round.prompt}</h2>
      <form
        className="answer"
        onSubmit={event => {
          event.preventDefault();
          flight.submit();
        }}
      >
        <label className="sr-only" htmlFor="answer">Your answer</label>
        <input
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
      </form>
      <div className="question__feedback">
        <p id="feedback" role="status">{flight.feedback}</p>
        {flight.suggestion && (
          <button type="button" className="text-button" onClick={flight.acceptSuggestion}>
            Use this answer &amp; launch
          </button>
        )}
        {hints && !flight.busy && (
          <button type="button" className="text-button" onClick={flight.askHint}>Need a hint?</button>
        )}
      </div>
    </article>
  );
}
