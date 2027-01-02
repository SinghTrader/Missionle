"use client";

import { useSyncExternalStore } from "react";
import { currentDay } from "../game/calendar";
import { isOver, type Plan, type Round, ROUNDS, totalOf } from "../game/mission";
import { tierFor } from "../game/tiers";
import { allKeys, read, readJson, write } from "./storage";

/** What is saved of a mission. `deadline` belongs to the question that is open, in milliseconds. */
export interface Flight { rounds: Round[]; deadline?: number }

// Players have missions saved under these keys, so they can never change.
const FLIGHT = "missionle-mission-v2:";
const BEST = "missionle-best-v2:";
/** The first version of the game: five answers a day, each saved under its own key. */
const FIRST_VERSION = "missionle-route-v1:";

const EMPTY: Flight = { rounds: [] };

/** Only missions that are the same for everybody are kept. The others have a new set of questions every time. */
const keyFor = (plan: Plan) =>
  plan.mode === "daily" || plan.mode === "archive" ? `${FLIGHT}${plan.mode}:${plan.day}` : null;

function isRound(value: unknown): value is Round {
  const round = value as Round | null;
  return typeof round === "object" && round !== null
    && (round.answer === null || typeof round.answer === "string")
    && typeof round.label === "string"
    && (round.points === 0 || tierFor(round.points) !== null);
}

function parseFlight(value: unknown): Flight {
  const { rounds, deadline } = (value ?? {}) as Partial<Flight>;
  if (!Array.isArray(rounds) || rounds.length > ROUNDS || !rounds.every(isRound)) return EMPTY;
  return { rounds, deadline: typeof deadline === "number" ? deadline : undefined };
}

export function loadFlight(plan: Plan): Flight {
  const key = keyFor(plan);
  return key ? parseFlight(readJson(key)) : EMPTY;
}

/** Saves a mission, unless another tab is already further. Returns what is saved now. */
export function saveFlight(plan: Plan, flight: Flight): Flight {
  const key = keyFor(plan);
  if (!key) {
    if (isOver(flight.rounds)) saveBest(plan, totalOf(flight.rounds));
    return flight;
  }
  const saved = loadFlight(plan);
  if (saved.rounds.length > flight.rounds.length) return saved;
  write(key, JSON.stringify(flight));
  changed();
  return flight;
}

const bestKey = (plan: Plan) => BEST + (plan.mode === "theme" ? plan.theme : plan.mode);

function saveBest(plan: Plan, score: number) {
  if (score <= readBest(bestKey(plan))) return;
  write(bestKey(plan), String(score));
  changed();
}

const readBest = (key: string) => Number(read(key)) || 0;

/* Statistics */

export interface Stats {
  streak: number;
  played: number;
  average: number;
  best: number;
  /** How many missions ended in each rank band, and every day with its score. */
  scores: Map<number, number>;
  archive: Map<number, number>;
  bests: Map<string, number>;
  /** The daily mission as far as it has been flown. */
  today: Flight;
}

/** Days finished in the first version. They had other questions, so only the day itself still counts. */
function daysOfFirstVersion(keys: string[]): number[] {
  return keys
    .filter(key => key.startsWith(FIRST_VERSION) && key.endsWith(":4"))
    .map(key => Number(key.slice(FIRST_VERSION.length).split(":")[0]))
    .filter(Number.isInteger);
}

function collect(mode: "daily" | "archive", keys: string[]): Map<number, number> {
  const start = `${FLIGHT}${mode}:`;
  const scores = new Map<number, number>();
  for (const key of keys) {
    const day = Number(key.slice(start.length));
    if (!key.startsWith(start) || !Number.isInteger(day)) continue;
    const { rounds } = parseFlight(readJson(key));
    if (isOver(rounds)) scores.set(day, totalOf(rounds));
  }
  return scores;
}

export function countStreak(days: Set<number>, today: number): number {
  // Today still has to be flown, so a streak that reached yesterday is alive.
  let day = days.has(today) ? today : today - 1;
  let streak = 0;
  while (days.has(day--)) streak++;
  return streak;
}

function compute(): Stats {
  const today = currentDay();
  const keys = allKeys();
  const scores = collect("daily", keys);
  const days = new Set([...scores.keys(), ...daysOfFirstVersion(keys)]);
  const points = [...scores.values()];
  return {
    streak: countStreak(days, today),
    played: days.size,
    average: points.length ? Math.round(points.reduce((sum, score) => sum + score, 0) / points.length) : 0,
    best: Math.max(0, ...points),
    scores,
    archive: collect("archive", keys),
    bests: new Map(keys.filter(key => key.startsWith(BEST)).map(key => [key.slice(BEST.length), readBest(key)])),
    today: loadFlight({ mode: "daily", day: today }),
  };
}

const listeners = new Set<() => void>();
let snapshot: { day: number; stats: Stats } | null = null;

function changed() {
  snapshot = null;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith("missionle-")) changed();
  };
  window.addEventListener("storage", onStorage);
  document.addEventListener("visibilitychange", changed);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
    document.removeEventListener("visibilitychange", changed);
  };
}

function current(): Stats {
  const day = currentDay();
  if (snapshot?.day !== day) snapshot = { day, stats: compute() };
  return snapshot.stats;
}

const unknown = () => null;

/** Everything that is saved in this browser. Null in the prerendered page. */
export const useStats = () => useSyncExternalStore<Stats | null>(subscribe, current, unknown);
