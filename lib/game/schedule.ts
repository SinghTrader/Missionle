import { hash } from "../hash";
import { QUESTIONS } from "../questions";
import { LAUNCH_DAY } from "./calendar";
import { THEMES, type Prompt, type ThemeId } from "./types";

/**
 * How many questions of each theme take part in the daily mission, and since which day.
 *
 * Past missions must never change, because people have played and shared them. So to put new questions
 * into the daily mission: add them at the END of a theme, and add a new season here with the new totals
 * that starts on a day in the future. New questions are always flown first.
 * Until then they only turn up in Unlimited and in the themes.
 */
export interface Season { since: number; sizes: Record<ThemeId, number> }

export const SEASONS: Season[] = [
  { since: LAUNCH_DAY, sizes: { world: 37, food: 25, nature: 24, science: 24, screen: 25, sport: 24, life: 25 } },
];

/** The same shuffle for everybody, for as long as the seed is the same. */
function shuffled<T>(items: T[], seed: string): T[] {
  return items
    .map((item, index) => ({ item, order: hash(`${seed}:${index}`) }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}

/** A theme flies through all of its questions before one of them comes back. */
function promptOn(theme: ThemeId, day: number): Prompt {
  const current = Math.max(0, SEASONS.findLastIndex(season => day >= season.since));
  const { since, sizes } = SEASONS[current];
  const old = SEASONS[current - 1]?.sizes[theme] ?? 0;
  const all = Array.from({ length: sizes[theme] }, (_, index) => index);
  const order = [
    ...shuffled(all.slice(old), `new:${theme}:${current}`),
    ...shuffled(all.slice(0, old), `old:${theme}:${current}`),
  ];
  const turn = (((day - since) % order.length) + order.length) % order.length;
  return QUESTIONS[theme][order[turn]];
}

/** One question from every theme, in an order that differs from day to day. */
export const dailyPrompts = (day: number): Prompt[] =>
  shuffled(THEMES.map(theme => theme.id), `day:${day}`).map(theme => promptOn(theme, day));

/** Questions of today and the week ahead stay out of the other modes, so nobody gets to practise them. */
function reserved(day: number): Set<string> {
  const ids = new Set<string>();
  for (let ahead = 0; ahead < 7; ahead++) for (const prompt of dailyPrompts(day + ahead)) ids.add(prompt.id);
  return ids;
}

export const MISSION_LENGTH = THEMES.length;

/** Seven questions from one theme, or one from each when no theme is given. */
export function freePrompts(seed: string, today: number, theme?: ThemeId): Prompt[] {
  const taken = reserved(today);
  const pick = (id: ThemeId) => shuffled(QUESTIONS[id].filter(prompt => !taken.has(prompt.id)), `${seed}:${id}`);
  if (theme) return pick(theme).slice(0, MISSION_LENGTH);
  return shuffled(THEMES.map(({ id }) => id), seed).map(id => pick(id)[0]);
}
