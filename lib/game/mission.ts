import { hash } from "../hash";
import { SITE_URL } from "../site";
import { missionNumber } from "./calendar";
import { LY_PER_POINT } from "../world/scale";
import { rankFor, tierFor } from "./tiers";
import { THEMES, type ThemeId } from "./types";

export const SECONDS_PER_PROMPT = 25;
export const ROUNDS = 7;

export type Plan =
  | { mode: "daily"; day: number }
  /** A daily mission from the past. It never counts for the streak. */
  | { mode: "archive"; day: number }
  | { mode: "unlimited"; seed: string }
  | { mode: "theme"; theme: ThemeId; seed: string };

/** One finished question. `answer` is null when nothing was launched in time. */
export interface Round {
  answer: string | null;
  label: string;
  points: number;
}

export const isOver = (rounds: Round[]) => rounds.length >= ROUNDS;
export const totalOf = (rounds: Round[]) => rounds.reduce((sum, round) => sum + round.points, 0);
export const distanceOf = (rounds: Round[]) => totalOf(rounds) * LY_PER_POINT;

export function planTitle(plan: Plan): string {
  if (plan.mode === "daily" || plan.mode === "archive") return `Mission #${missionNumber(plan.day)}`;
  if (plan.mode === "unlimited") return "Unlimited";
  return THEMES.find(theme => theme.id === plan.theme)?.name ?? "Mission";
}

const number = new Intl.NumberFormat("en-US");
export const lightYears = (ly: number) => number.format(Math.round(ly));

export function shareText(plan: Plan, rounds: Round[]): string {
  const score = totalOf(rounds);
  const trail = rounds.map(round => tierFor(round.points)?.emoji ?? "⬛").join("");
  return [
    `Missionle ${planTitle(plan).replace("Mission ", "")} 🚀`,
    `${score} points · ${lightYears(score * LY_PER_POINT)} light-years · ${rankFor(score).name}`,
    "",
    trail,
    SITE_URL.replace("https://www.", ""),
  ].join("\n");
}

const LOST = ["No signal. The engines never started.", "Your crew is still staring at the keyboard.", "Houston, we have a blank.", "The countdown was the easy part."];

/** What the game says when the clock runs out. */
export const lostRemark = (seed: string) => LOST[hash(seed) % LOST.length];
