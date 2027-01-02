import { describe, expect, test } from "vitest";
import { editDistance, judge, normalize } from "../lib/game/answers";
import { parse } from "../lib/questions/parse";

const [pasta] = parse("food", `
? Name something to eat
10 spaghetti, berries = berry mix
30 mac & cheese = macaroni and cheese, The Big One
60 crème brûlée, pho, pie
85 penne, pens
`);

const answerTo = (typed: string) => {
  const verdict = judge(pasta, typed);
  return verdict.kind === "miss" ? "miss" : `${verdict.kind}: ${verdict.answer.label}`;
};

test("normalize ignores case, accents, spaces and punctuation", () => {
  expect(normalize("  Crème-Brûlée! ")).toBe("cremebrulee");
  expect(normalize("Mac & Cheese")).toBe("macandcheese");
  expect(["Ørsted", "Błędów", "Straße", "Kızılırmak"].map(normalize)).toEqual(["orsted", "bledow", "strasse", "kizilirmak"]);
  expect(new Set(["C", "C++", "C#"].map(normalize)).size).toBe(3);
});

test("editDistance counts a swap of two letters as one mistake", () => {
  expect(editDistance("pasta", "pasta")).toBe(0);
  expect(editDistance("psata", "pasta")).toBe(1);
  expect(editDistance("", "abc")).toBe(3);
});

describe("judge", () => {
  test.each([
    ["Spaghetti", "hit: Spaghetti"],
    ["some spaghetti", "hit: Spaghetti"],
    ["MACARONI AND CHEESE", "hit: Mac & cheese"],
    ["creme brulee", "hit: Crème brûlée"],
    ["big one", "hit: The Big One"],
    ["the big one", "hit: The Big One"],
    ["berry", "hit: Berries"],
    ["pies", "hit: Pie"],
  ])("accepts %s", (typed, expected) => expect(answerTo(typed)).toBe(expected));

  test.each([
    ["spagetti", "almost: Spaghetti"],
    ["creme brule", "almost: Crème brûlée"],
  ])("asks about %s", (typed, expected) => expect(answerTo(typed)).toBe(expected));

  test.each(["", "   ", "!!!", "banana", "pha", "the"])("rejects “%s”", typed => expect(answerTo(typed)).toBe("miss"));

  test("does not guess between two answers that are equally close", () => {
    expect(answerTo("pense")).toBe("miss");
  });
});
