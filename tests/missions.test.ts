import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  DAILY_ROUNDS, dailyRounds, HOME, isLongestJump, jumpLength, jumpTier, practiceRounds, routeFrom, unchartedStops,
} from "@/lib/missions/engine";
import { CURRENT_BANK_DAY, formatCountdown, LAUNCH_DAY, missionNumber } from "@/lib/missions/calendar";
import { practiceThemes, type PracticeThemeId } from "@/lib/missions/practice-themes";
import type { Round } from "@/lib/missions/types";
import golden from "./golden-missions.json";

function digest(rounds: Round[]): string {
  const flat = rounds.map(round => ({
    topic: round.topic,
    prompt: round.prompt,
    source: round.source ?? null,
    answers: round.answers.map(answer => [answer.id, answer.label, answer.dx, answer.dy]),
    lookups: [...round.lookups].map(([spelling, answer]) => [spelling, answer.id]),
  }));
  return createHash("sha256").update(JSON.stringify(flat)).digest("hex").slice(0, 12);
}

// The digests come from the original vanilla game. Saved flights store answer ids only, so
// changing a past mission would rewrite the history in every player's browser.
describe("missions match the original game", () => {
  it("starts on the same day", () => expect(LAUNCH_DAY).toBe(golden.launchDay));

  it("deals the same daily rounds", () => {
    expect(golden.daily.map((_, index) => digest(dailyRounds(LAUNCH_DAY + index)))).toEqual(golden.daily);
  });

  it("deals the same practice rounds", () => {
    const themes = Object.keys(practiceThemes) as PracticeThemeId[];
    expect(Object.fromEntries(themes.map(theme => [theme, digest(practiceRounds(theme))]))).toEqual(golden.practice);
  });
});

describe("routes", () => {
  const rounds = dailyRounds(CURRENT_BANK_DAY);

  it("starts at Home Base and adds one stop per answer", () => {
    const trail = rounds.map(round => round.answers[0]);
    const route = routeFrom(trail);
    expect(route[0]).toEqual(HOME);
    expect(route).toHaveLength(DAILY_ROUNDS + 1);
    expect(route[5].x).toBe(trail.reduce((sum, answer) => sum + answer.dx, 0));
    expect(route[5].distance).toBeCloseTo(Math.hypot(route[5].x, route[5].y));
  });

  it("offers at most three uncharted stops, and none after the last round", () => {
    for (const round of rounds) {
      const stops = unchartedStops(HOME, round);
      expect(stops.length).toBe(Math.min(3, round.answers.length));
    }
    expect(unchartedStops(HOME, undefined)).toEqual([]);
  });
});

describe("jumps", () => {
  const rounds = dailyRounds(CURRENT_BANK_DAY);

  it("calls out only the longest jump of a round", () => {
    for (const round of rounds) {
      const longest = round.answers.filter(answer => isLongestJump(round, answer));
      expect(longest).toHaveLength(1);
      // Rounding can move a jump by a light-year at most.
      const reach = Math.max(...round.answers.map(jumpLength));
      expect(reach - jumpLength(longest[0])).toBeLessThan(1.5);
    }
  });

  it("does not praise the only possible answer", () => {
    const [round] = practiceRounds("geography");
    expect(round.answers).toHaveLength(1);
    expect(isLongestJump(round, round.answers[0])).toBe(false);
  });

  it("rates jumps from 0 to 1", () => {
    expect([jumpTier(900), jumpTier(1760), jumpTier(3000)]).toEqual([0, 0.5, 1]);
  });
});

describe("calendar", () => {
  it("numbers missions from launch day", () => {
    expect(missionNumber(LAUNCH_DAY)).toBe("001");
    expect(missionNumber(CURRENT_BANK_DAY)).toBe("028");
  });

  it("formats the countdown", () => expect(formatCountdown(3 * 3600 + 4 * 60 + 5)).toBe("03:04:05"));
});
