import type { Round } from "../game/mission";
import { readJson, write } from "./storage";

/** How other players did on the same daily mission. */
export interface Crew {
  players: number;
  /** Percentage of the other players with a lower score. Null when there are no others yet. */
  better: number | null;
  /** Players per 50 points: 0–49, 50–99, … up to a perfect 700. */
  histogram: number[];
  /** For every question, how many other players gave the same answer. */
  picks: number[];
}

const ID = "missionle-crew-v1";

/** A random number for this browser, so nobody is counted twice. It says nothing about who it is. */
function crewId(): string {
  const saved = readJson(ID);
  if (typeof saved === "string") return saved;
  const id = crypto.randomUUID();
  write(ID, JSON.stringify(id));
  return id;
}

const isNumbers = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every(item => typeof item === "number");

/** Hands in a finished daily mission. Null when there is no connection or no database. */
export async function compareFlight(day: number, rounds: Round[]): Promise<Crew | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  try {
    const { getSupabase } = await import("./supabase");
    const { data, error } = await getSupabase().rpc("log_flight", {
      p_day: day,
      p_crew: crewId(),
      p_points: rounds.map(round => round.points),
      p_answers: rounds.map(round => round.answer ?? ""),
    });
    if (error || typeof data?.players !== "number" || !isNumbers(data.histogram) || !isNumbers(data.picks)) return null;
    return data as Crew;
  } catch {
    return null;
  }
}
