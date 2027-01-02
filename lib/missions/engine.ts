import { hash } from "../hash";
import { normalize } from "./answers";
import { CURRENT_BANK_DAY, LAUNCH_DAY } from "./calendar";
import { practiceThemes, type PracticeThemeId } from "./practice-themes";
import { currentBank, launchBank, sources } from "./question-bank";
import type { Answer, Question, Round, Stop } from "./types";

export const DAILY_ROUNDS = 5;
export const HOME: Stop = { x: 0, y: 0, label: "Home Base", jump: 0, distance: 0 };

const MIN_JUMP = 1050;
const JUMP_SPREAD = 1420;
export const MAX_JUMP = MIN_JUMP + JUMP_SPREAD;

const distance = new Intl.NumberFormat("en-US");
export const formatDistance = (value: number) => `${distance.format(Math.round(value))} LY`;

/** The five rounds for a UTC day. Everyone gets the same ones. */
export function dailyRounds(day: number): Round[] {
  const recent = day >= CURRENT_BANK_DAY;
  const bank = recent ? currentBank : launchBank;
  const cycle = Math.max(0, day - (recent ? CURRENT_BANK_DAY : LAUNCH_DAY));
  const topics = Object.keys(bank);
  const bucket = Math.floor(cycle / 2);
  const start = (bucket * 3 + (cycle % 2) * DAILY_ROUNDS) % topics.length;

  return Array.from({ length: DAILY_ROUNDS }, (_, index) => {
    const topicIndex = (start + index) % topics.length;
    const topic = topics[topicIndex];
    const variants = bank[topic];
    return buildRound(variants[(bucket + topicIndex) % variants.length], topic, day, sources[topic]);
  });
}

export function practiceRounds(theme: PracticeThemeId): Round[] {
  return practiceThemes[theme].questions.map(([topic, question], index) =>
    buildRound(question, topic, `practice:${theme}:${index}`));
}

function buildRound(question: Question, topic: string, seed: string | number, source?: string): Round {
  const answers = question.answers.map((label, rank): Answer => {
    const id = normalize(label);
    const tier = rank / Math.max(1, question.answers.length - 1);
    const jump = MIN_JUMP + Math.round((tier * JUMP_SPREAD) / 10) * 10;
    const bearing = -33 + (hash(`${seed}:${topic}:${id}`) % 67);
    const angle = (bearing * Math.PI) / 180;
    return { id, label, dx: Math.round(Math.cos(angle) * jump), dy: Math.round(Math.sin(angle) * jump) };
  });

  const lookups = new Map<string, Answer>();
  for (const answer of answers) {
    for (const spelling of [answer.label, ...(question.aliases[answer.label] ?? [])]) {
      lookups.set(normalize(spelling), answer);
      if (/^[A-Z]/.test(answer.label)) lookups.set(normalize(`the ${spelling}`), answer);
    }
  }

  return { topic, prompt: question.prompt, source, answers, lookups };
}

/** Rounding moves a jump slightly off its tier, so measure what the ship actually flies. */
export const jumpLength = (answer: Answer) => Math.hypot(answer.dx, answer.dy);

/** From 0 for the most obvious answer to 1 for the rarest one. */
export const jumpTier = (jump: number) => Math.max(0, Math.min(1, (jump - MIN_JUMP) / JUMP_SPREAD));

/** Whether no other answer in the round would have carried the ship further. */
export const isLongestJump = ({ answers }: Round, answer: Answer) =>
  answers.length > 1 && answers[answers.length - 1].id === answer.id;

export function destination(from: Stop, answer: Answer): Stop {
  const x = from.x + answer.dx;
  const y = from.y + answer.dy;
  return { x, y, label: answer.label, jump: jumpLength(answer), distance: Math.hypot(x, y) };
}

export function routeFrom(trail: Answer[]): Stop[] {
  const route = [HOME];
  for (const answer of trail) route.push(destination(route[route.length - 1], answer));
  return route;
}

export const finalDistance = (trail: Answer[]) => routeFrom(trail)[trail.length].distance;

/** Up to three possible next stops, shown on the map as question marks. */
export function unchartedStops(from: Stop, round: Round | undefined): Stop[] {
  if (!round) return [];
  const { answers } = round;
  const picks = new Set([0, Math.floor(answers.length / 2), answers.length - 1]);
  return Array.from(picks, index => destination(from, answers[index]));
}
