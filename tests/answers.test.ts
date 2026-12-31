import { describe, expect, it } from "vitest";
import { hintFor, judge, normalize } from "@/lib/missions/answers";
import { dailyRounds, practiceRounds } from "@/lib/missions/engine";
import { CURRENT_BANK_DAY, LAUNCH_DAY } from "@/lib/missions/calendar";
import type { Round } from "@/lib/missions/types";

function roundWith(prompt: string): Round {
  for (let day = LAUNCH_DAY; day < CURRENT_BANK_DAY + 60; day++) {
    const round = dailyRounds(day).find(item => item.prompt.startsWith(prompt));
    if (round) return round;
  }
  throw new Error(`No round starts with "${prompt}"`);
}

const southAmerica = roundWith("Name a sovereign country in South America");
const dice = roundWith("What total can you roll with two standard dice");

describe("judge", () => {
  it.each(["Brazil", "  brazil ", "BRASIL", "the Brazil"])("accepts %j", raw => {
    expect(judge(raw, southAmerica, false)).toMatchObject({ kind: "match", corrected: false, answer: { id: "brazil" } });
  });

  it.each(["Brazl", "Brazzil", "Barzil", "Brasul"])("corrects the typo %j in a daily flight", raw => {
    expect(judge(raw, southAmerica, false)).toMatchObject({ kind: "match", corrected: true, answer: { id: "brazil" } });
  });

  it("asks first in practice", () => {
    const [paris] = practiceRounds("geography");
    expect(judge("Pariss", paris, true)).toMatchObject({ kind: "suggestion", answer: { id: "paris" } });
  });

  it("rejects wrong answers and empty input", () => {
    expect(judge("Germany", southAmerica, false).kind).toBe("miss");
    expect(judge("   ", southAmerica, false).kind).toBe("miss");
  });

  it("reads numbers literally", () => {
    expect(judge("7", dice, false)).toMatchObject({ kind: "match", answer: { id: "7" } });
    expect(judge("７", dice, false)).toMatchObject({ kind: "match", answer: { id: "7" } });
    for (const raw of ["-7", "1.0", "13"]) expect(judge(raw, dice, false).kind).toBe("miss");
  });
});

it("normalises accents, case and punctuation", () => expect(normalize("Café & Bar!")).toBe("cafeandbar"));

it("hints without giving the answer away", () => {
  expect(hintFor(southAmerica)).toBe("One valid answer starts with “B”.");
  expect(hintFor(dice)).toBe("One valid answer is between 4 and 10.");
});
