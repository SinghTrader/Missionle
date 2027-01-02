export type ThemeId = "world" | "food" | "nature" | "science" | "screen" | "sport" | "life";

export interface Theme { id: ThemeId; name: string; about: string; color: string; planet: "gas" | "rock" | "moon" }

/** A daily mission has one question from each of these. */
export const THEMES: Theme[] = [
  { id: "world", name: "Planet Earth", about: "countries, cities and landmarks", color: "#4f9be0", planet: "gas" },
  { id: "food", name: "Space Food", about: "everything you can eat or drink", color: "#f0a04b", planet: "gas" },
  { id: "nature", name: "Life Forms", about: "animals, trees and flowers", color: "#6cc46a", planet: "rock" },
  { id: "science", name: "Mission Control", about: "space, science and inventions", color: "#84ecd1", planet: "moon" },
  { id: "screen", name: "Transmissions", about: "films, series, music and games", color: "#c08bff", planet: "gas" },
  { id: "sport", name: "Zero G Games", about: "sports, teams and playing around", color: "#ff7f6b", planet: "rock" },
  { id: "life", name: "Home Base", about: "everyday things, people and stories", color: "#e8c86a", planet: "moon" },
];

export interface Answer {
  /** The normalised label. Saved missions refer to answers by this. */
  id: string;
  label: string;
  points: number;
  aliases: string[];
}

export interface Prompt {
  /** The normalised question, so rewording one makes it a new question. */
  id: string;
  theme: ThemeId;
  text: string;
  answers: Answer[];
}
