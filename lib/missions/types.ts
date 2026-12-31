export type Aliases = Record<string, string[]>;

export interface Question {
  prompt: string;
  /** Ordered from the most obvious answer to the least obvious one. */
  answers: string[];
  aliases: Aliases;
}

export type QuestionBank = Record<string, Question[]>;

export interface Answer {
  id: string;
  label: string;
  dx: number;
  dy: number;
}

export interface Round {
  topic: string;
  prompt: string;
  source?: string;
  answers: Answer[];
  /** Every accepted spelling, normalised, mapped to its answer. */
  lookups: ReadonlyMap<string, Answer>;
}

/** A place on the flight map. The first stop of every route is Home Base. */
export interface Stop {
  x: number;
  y: number;
  label: string;
  jump: number;
  /** Straight-line distance from Home Base. */
  distance: number;
}
