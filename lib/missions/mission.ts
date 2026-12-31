import { formatDay, missionNumber } from "./calendar";
import { dailyRounds, practiceRounds } from "./engine";
import { practiceThemes, type PracticeThemeId } from "./practice-themes";
import type { Round } from "./types";

interface MissionBase {
  title: string;
  rounds: Round[];
  /** Seeds the star field and the share card. */
  seed: string;
}

export interface LoggedMission extends MissionBase {
  kind: "daily" | "archive";
  day: number;
}

export interface PracticeMission extends MissionBase {
  kind: "practice";
  theme: PracticeThemeId;
}

export type Mission = LoggedMission | PracticeMission;

export function loggedMission(kind: LoggedMission["kind"], day: number): LoggedMission {
  const title = `${kind === "archive" ? "Archive · " : ""}Mission #${missionNumber(day)} · ${formatDay(day)}`;
  return { kind, day, title, rounds: dailyRounds(day), seed: String(day) };
}

export function practiceMission(theme: PracticeThemeId): PracticeMission {
  return {
    kind: "practice",
    theme,
    title: `Practice · ${practiceThemes[theme].label}`,
    rounds: practiceRounds(theme),
    seed: theme,
  };
}
