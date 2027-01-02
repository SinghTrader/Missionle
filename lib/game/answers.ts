import type { Answer, Prompt } from "./types";

// Letters that are not a letter with an accent, so Unicode cannot take them apart.
const LETTERS: Record<string, string> = { ł: "l", ø: "o", đ: "d", ð: "d", ı: "i", æ: "ae", œ: "oe", ß: "ss", þ: "th" };

/** Lower case letters and digits only, so accents, spaces and punctuation never cost a point. */
export const normalize = (value: string) =>
  value.normalize("NFKD").toLowerCase()
    .replaceAll("&", "and").replaceAll("+", "plus").replaceAll("#", "sharp")
    .replace(/[łøđðıæœßþ]/g, letter => LETTERS[letter])
    .replace(/[^a-z0-9]/g, "");

/** What the player typed: the same, without a leading article. */
function clean(value: string): string {
  return normalize(value.trim().replace(/^(an?|the|some)\s+(?=\S)/i, "")) || normalize(value);
}

/** One spelling for "berries", "berry" and "berrys". */
function singular(word: string): string {
  if (word.length > 4 && word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (word.length > 4 && /(ches|shes|sses|xes|zes|oes)$/.test(word)) return word.slice(0, -2);
  return word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word;
}

interface Index { exact: Map<string, Answer>; singular: Map<string, Answer> }

const indexes = new WeakMap<Prompt, Index>();

function indexFor(prompt: Prompt): Index {
  let index = indexes.get(prompt);
  if (index) return index;
  index = { exact: new Map(), singular: new Map() };
  // In this order, so "The Batman" and "Batman" can be two different answers.
  for (const spell of [normalize, clean]) {
    for (const answer of prompt.answers) {
      for (const name of [answer.label, ...answer.aliases]) {
        const spelling = spell(name);
        if (!index.exact.has(spelling)) index.exact.set(spelling, answer);
        if (!index.singular.has(singular(spelling))) index.singular.set(singular(spelling), answer);
      }
    }
  }
  indexes.set(prompt, index);
  return index;
}

/** How many letters to add, drop, change or swap to get from one word to the other. */
export function editDistance(a: string, b: string): number {
  let before: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, column) => column);
  for (let row = 1; row <= a.length; row++) {
    const next = [row];
    for (let column = 1; column <= b.length; column++) {
      const same = a[row - 1] === b[column - 1];
      let best = Math.min(last[column] + 1, next[column - 1] + 1, last[column - 1] + (same ? 0 : 1));
      if (row > 1 && column > 1 && a[row - 1] === b[column - 2] && a[row - 2] === b[column - 1]) {
        best = Math.min(best, before[column - 2] + 1);
      }
      next.push(best);
    }
    before = last;
    last = next;
  }
  return last[b.length];
}

const allowedTypos = (length: number) => (length < 4 ? 0 : length < 6 ? 1 : length < 10 ? 2 : 3);

export type Verdict =
  | { kind: "hit"; answer: Answer }
  /** Close to exactly one answer. The player decides whether that is what they meant. */
  | { kind: "almost"; answer: Answer; spelling: string }
  | { kind: "miss" };

export function judge(prompt: Prompt, typed: string): Verdict {
  const guess = clean(typed);
  if (!guess) return { kind: "miss" };
  const index = indexFor(prompt);
  const hit = index.exact.get(normalize(typed)) ?? index.exact.get(guess) ?? index.singular.get(singular(guess));
  if (hit) return { kind: "hit", answer: hit };

  let best = allowedTypos(guess.length) + 1;
  let found: Answer | null = null;
  let spelling = "";
  for (const answer of prompt.answers) {
    for (const name of [answer.label, ...answer.aliases]) {
      const target = clean(name);
      if (Math.abs(target.length - guess.length) > 3 || allowedTypos(target.length) === 0) continue;
      const distance = editDistance(guess, target);
      if (distance > allowedTypos(target.length)) continue;
      if (distance < best) [best, found, spelling] = [distance, answer, name];
      else if (distance === best && found !== answer) found = null;
    }
  }
  return found ? { kind: "almost", answer: found, spelling } : { kind: "miss" };
}
