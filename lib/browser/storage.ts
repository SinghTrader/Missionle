import { currentDay } from "../missions/calendar";
import { DAILY_ROUNDS, dailyRounds, finalDistance } from "../missions/engine";
import type { Answer, Round } from "../missions/types";

// Players already have flights saved under these keys, so they can never change.
const PREFIX = { daily: "missionle-route-v1:", archive: "missionle-archive-v1:" } as const;

export type Logbook = keyof typeof PREFIX;

/** Holds answers for this visit when the browser refuses to store them. */
const memory = new Map<string, string>();
let available = true;

export const isStorageAvailable = () => available;

const keyFor = (book: Logbook, day: number, round: number) => `${PREFIX[book]}${day}:${round}`;

function read(key: string): string | null {
  const held = memory.get(key);
  if (held) return held;
  try {
    return localStorage.getItem(key);
  } catch {
    available = false;
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    available = false;
    memory.set(key, value);
  }
}

function readBook(book: Logbook, day: number, rounds: Round[]): Answer[] {
  const trail: Answer[] = [];
  for (const [index, round] of rounds.entries()) {
    const id = read(keyFor(book, day, index));
    const answer = round.answers.find(item => item.id === id);
    if (!answer) break;
    trail.push(answer);
  }
  return trail;
}

/** An archive flight falls back to the daily one, but only when that was finished on the day. */
export function readTrail(book: Logbook, day: number, rounds = dailyRounds(day)): Answer[] {
  const saved = readBook(book, day, rounds);
  if (book === "daily" || saved.length) return saved;
  const original = readBook("daily", day, rounds);
  return original.length === DAILY_ROUNDS ? original : [];
}

/**
 * Saves one jump and returns the trail as it now stands, which can differ from the caller's
 * when another tab got there first. Returns null when a daily mission has just expired.
 */
export async function saveJump(
  book: Logbook, day: number, rounds: Round[], index: number, answer: Answer,
): Promise<Answer[] | null> {
  const apply = () => {
    if (book === "daily" && currentDay() !== day) return null;
    const trail = readTrail(book, day, rounds);
    if (trail.length !== index) return trail;
    write(keyFor(book, day, index), answer.id);
    return [...trail, answer];
  };

  if (!navigator.locks?.request) return apply();
  try {
    return await navigator.locks.request(PREFIX[book] + day, apply);
  } catch {
    return apply();
  }
}

/** Runs the listener when another tab changes a logbook. */
export function watchLogbooks(books: Logbook[], listener: () => void): () => void {
  const onStorage = ({ key }: StorageEvent) => {
    if (key === null || books.some(book => key.startsWith(PREFIX[book]))) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

/** Every day up to today with at least one saved daily answer, oldest first. */
function daysFlown(today: number): number[] {
  const keys = [...memory.keys()];
  try {
    for (let index = 0; index < localStorage.length; index++) keys.push(localStorage.key(index) ?? "");
  } catch {
    available = false;
  }

  const days = new Set<number>();
  for (const key of keys) {
    if (!key.startsWith(PREFIX.daily)) continue;
    const day = Number(key.slice(PREFIX.daily.length).split(":")[0]);
    if (Number.isInteger(day) && day <= today) days.add(day);
  }
  return [...days].sort((a, b) => a - b);
}

/** Distance from Home Base for every finished daily mission, in day order. */
export function finishedFlights(today: number): Map<number, number> {
  const flights = new Map<number, number>();
  for (const day of daysFlown(today)) {
    const trail = readTrail("daily", day);
    if (trail.length === DAILY_ROUNDS) flights.set(day, finalDistance(trail));
  }
  return flights;
}
