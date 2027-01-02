import { describe, expect, test } from "vitest";
import { judge, normalize } from "../lib/game/answers";
import { TIERS } from "../lib/game/tiers";
import { QUESTIONS } from "../lib/questions";
import { parse } from "../lib/questions/parse";

const all = Object.entries(QUESTIONS).flatMap(([theme, prompts]) => prompts.map(prompt => ({ theme, prompt })));

test("every question is asked only once", () => {
  const ids = all.map(({ prompt }) => prompt.id);
  expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
});

describe.each(all)("$theme: $prompt.text", ({ theme, prompt }) => {
  test("is complete", () => {
    const count = (points: number) => prompt.answers.filter(answer => answer.points === points).length;
    expect(prompt.theme).toBe(theme);
    expect(count(10), "answers that everybody gives").toBeGreaterThan(0);
    expect(count(100), "answers worth 100 points").toBe(1);
    expect(prompt.answers.filter(answer => !TIERS.some(tier => tier.points === answer.points))).toEqual([]);
  });

  test("has no answer twice", () => {
    const owner = new Map<string, string>();
    const twice: string[] = [];
    for (const answer of prompt.answers) {
      for (const name of new Set([answer.label, ...answer.aliases].map(normalize))) {
        if (!name || owner.has(name)) twice.push(`${answer.label} (${owner.get(name)})`);
        owner.set(name, answer.label);
      }
    }
    expect(twice).toEqual([]);
  });

  test("accepts every answer under every name", () => {
    const lost = prompt.answers.flatMap(answer => [answer.label, ...answer.aliases].filter(name => {
      const verdict = judge(prompt, name);
      return verdict.kind !== "hit" || verdict.answer !== answer;
    }));
    expect(lost).toEqual([]);
  });
});

test("a line that makes no sense is reported", () => {
  expect(() => parse("food", "? Name a soup\nten tomato")).toThrow("ten tomato");
  expect(() => parse("food", "10 tomato")).toThrow();
});
