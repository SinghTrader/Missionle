export type TierId = "junk" | "satellite" | "moon" | "comet" | "blackhole" | "supernova";

export interface Tier {
  id: TierId;
  points: number;
  name: string;
  color: string;
  emoji: string;
  /** What the game says when an answer ends here. */
  remark: string;
}

/** From the answer everybody gives to the one that nobody thinks of. */
export const TIERS: Tier[] = [
  { id: "junk", points: 10, name: "Space Junk", color: "#a9adc9", emoji: "🔧", remark: "The first thing everybody throws up there." },
  { id: "satellite", points: 15, name: "Satellite", color: "#ffb35c", emoji: "🛰️", remark: "Looked like a rare star. It was a satellite." },
  { id: "moon", points: 30, name: "Moon", color: "#a9b8ff", emoji: "🌙", remark: "Solid ground, but people have been here before." },
  { id: "comet", points: 60, name: "Comet", color: "#84ecd1", emoji: "☄️", remark: "You don't see one of these every night." },
  { id: "blackhole", points: 85, name: "Black Hole", color: "#c08bff", emoji: "🕳️", remark: "Deep space. Hardly anyone gets out here." },
  { id: "supernova", points: 100, name: "Supernova", color: "#ffd76b", emoji: "💥", remark: "The one answer that outshines them all." },
];

const byPoints = new Map(TIERS.map(tier => [tier.points, tier]));

/** The tier for a number of points, or null for a round that scored nothing. */
export const tierFor = (points: number): Tier | null => byPoints.get(points) ?? null;

export interface Rank { from: number; name: string; remark: string }

/** What a whole mission is worth, out of 700 points. */
export const RANKS: Rank[] = [
  { from: 0, name: "Cadet", remark: "The training tower misses you." },
  { from: 150, name: "Pilot", remark: "Clear of the neighbourhood. Good flying." },
  { from: 250, name: "Navigator", remark: "Past Orion, and you know the way back." },
  { from: 350, name: "Commander", remark: "Further out than most crews ever get." },
  { from: 450, name: "Legend", remark: "They name star charts after people like you." },
];

export const rankFor = (score: number) => RANKS.findLast(rank => score >= rank.from) ?? RANKS[0];
