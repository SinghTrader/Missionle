import { expect, test } from "vitest";
import { LAUNCH_DAY } from "../lib/game/calendar";
import { dailyPrompts, freePrompts, MISSION_LENGTH, SEASONS } from "../lib/game/schedule";
import { THEMES } from "../lib/game/types";
import { hash } from "../lib/hash";
import { QUESTIONS } from "../lib/questions";

const days = Array.from({ length: 120 }, (_, index) => LAUNCH_DAY + index);

test("every daily mission has one question from each theme", () => {
  for (const day of days) {
    expect(new Set(dailyPrompts(day).map(prompt => prompt.theme)).size).toBe(THEMES.length);
  }
});

test("a question stays away until its whole theme has been flown", () => {
  for (const { id } of THEMES) {
    const size = SEASONS[0].sizes[id];
    const asked = days.slice(0, size).map(day => dailyPrompts(day).find(prompt => prompt.theme === id)?.id);
    expect(new Set(asked).size).toBe(size);
  }
});

test("missions that people have played never change", () => {
  // Did this fail after adding questions? Then they were not added at the end, or without a new season.
  // See the explanation in lib/game/schedule.ts.
  const firstMonth = days.slice(0, 60).map(day => dailyPrompts(day).map(prompt => prompt.id).join()).join();
  expect(hash(firstMonth)).toBe(3887958829);
});

test("no season asks for more questions than there are", () => {
  for (const season of SEASONS) {
    for (const { id } of THEMES) expect(season.sizes[id]).toBeLessThanOrEqual(QUESTIONS[id].length);
  }
  expect(SEASONS.map(season => season.since)).toEqual(SEASONS.map(season => season.since).sort((a, b) => a - b));
});

test("other missions never give away this week’s questions", () => {
  const today = LAUNCH_DAY + 40;
  const coming = new Set(days.slice(40, 47).flatMap(day => dailyPrompts(day).map(prompt => prompt.id)));
  for (const theme of [undefined, ...THEMES.map(({ id }) => id)]) {
    for (let seed = 0; seed < 20; seed++) {
      const prompts = freePrompts(String(seed), today, theme);
      expect(prompts).toHaveLength(MISSION_LENGTH);
      expect(new Set(prompts.map(prompt => prompt.id)).size).toBe(MISSION_LENGTH);
      expect(prompts.filter(prompt => coming.has(prompt.id) || (theme && prompt.theme !== theme))).toEqual([]);
    }
  }
});
