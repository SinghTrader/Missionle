import { describe, expect, test } from "vitest";
import { countStreak } from "../lib/browser/logbook";
import { LAUNCH_DAY, missionNumber } from "../lib/game/calendar";
import { type Round, shareText, totalOf } from "../lib/game/mission";
import { rankFor, tierFor } from "../lib/game/tiers";

const round = (points: number): Round => ({ answer: points ? "pho" : null, label: "Pho", points });
const rounds = [30, 100, 15, 85, 0, 60, 10].map(round);

test("the share text shows the score but never an answer", () => {
  const text = shareText({ mode: "daily", day: LAUNCH_DAY + 29 }, rounds);
  expect(text).toBe([
    "Missionle #030 🚀", "300 points · 3,000 light-years · Navigator", "", "🌙💥🛰️🕳️⬛☄️🔧", "missionle.app",
  ].join("\n"));
  expect(text).not.toContain("Pho");
});

test("scores, tiers and ranks", () => {
  expect(totalOf(rounds)).toBe(300);
  expect(tierFor(0)).toBeNull();
  expect([0, 149, 150, 349, 350, 700].map(score => rankFor(score).name))
    .toEqual(["Cadet", "Cadet", "Pilot", "Navigator", "Commander", "Legend"]);
  expect(missionNumber(LAUNCH_DAY)).toBe("001");
});

describe("streak", () => {
  test.each([
    ["nothing flown", [], 0],
    ["today", [100], 1],
    ["yesterday keeps it alive", [98, 99], 2],
    ["a gap ends it", [96, 97, 99, 100], 2],
    ["the day before yesterday is too long ago", [97, 98], 0],
  ])("%s", (_, flown, streak) => expect(countStreak(new Set(flown), 100)).toBe(streak));
});
