import type { Answer, Round } from "./types";

export function normalize(value: string): string {
  return value.normalize("NFKD").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]/g, "");
}

/** True for one inserted, missing, wrong or swapped letter. */
export function oneEditAway(input: string, candidate: string): boolean {
  if (Math.abs(input.length - candidate.length) > 1 || input === candidate) return false;
  const first = [...input].findIndex((letter, index) => letter !== candidate[index]);
  if (first === -1) return candidate.length === input.length + 1;

  if (input.length === candidate.length) {
    const wrongLetter = input.slice(first + 1) === candidate.slice(first + 1);
    const swapped = input[first] === candidate[first + 1] &&
      input[first + 1] === candidate[first] &&
      input.slice(first + 2) === candidate.slice(first + 2);
    return wrongLetter || swapped;
  }

  return input.length > candidate.length
    ? input.slice(first + 1) === candidate.slice(first)
    : input.slice(first) === candidate.slice(first + 1);
}

/** The single answer this could be a typo of, or null when none or several fit. */
export function findCorrection(input: string, lookups: Round["lookups"], minLength: number): Answer | null {
  if (!/^[a-z]+$/.test(input) || input.length < minLength) return null;
  let match: Answer | null = null;

  for (const [candidate, answer] of lookups) {
    if (!/^[a-z]{4,}$/.test(candidate) || !oneEditAway(input, candidate)) continue;
    if (match && match.id !== answer.id) return null;
    match = answer;
  }

  return match;
}

export type Verdict =
  | { kind: "match"; answer: Answer; corrected: boolean }
  | { kind: "suggestion"; answer: Answer }
  | { kind: "miss" };

/** Daily flights accept a clear typo straight away. Practice asks "did you mean" first. */
export function judge(raw: string, round: Round, askFirst: boolean): Verdict {
  const text = raw.trim();
  // Keep signs and decimals in numeric rounds, so "-7" and "1.0" never pass as 7 and 10.
  const numeric = /^\d+$/.test(round.answers[0].id) && !/^[a-z]+$/i.test(text);
  const input = numeric ? text.normalize("NFKC") : normalize(text);

  const exact = round.lookups.get(input);
  if (exact) return { kind: "match", answer: exact, corrected: false };

  const similar = findCorrection(input, round.lookups, askFirst ? 5 : 4);
  if (!similar) return { kind: "miss" };
  return askFirst ? { kind: "suggestion", answer: similar } : { kind: "match", answer: similar, corrected: true };
}

export function hintFor(round: Round): string {
  const answer = round.answers[0].label;
  return /^\d+$/.test(answer)
    ? `One valid answer is between ${Math.max(0, Number(answer) - 3)} and ${Number(answer) + 3}.`
    : `One valid answer starts with “${answer.slice(0, 1).toUpperCase()}”.`;
}
