import { normalize } from "../game/answers";
import type { Answer, Prompt, ThemeId } from "../game/types";

/**
 * Questions are written as plain text:
 *
 *   ? Name a type of pasta
 *   10 spaghetti, macaroni = mac
 *   15 orzo
 *   30 lasagna = lasagne, fusilli
 *   60 orecchiette
 *   85 garganelli
 *   100 su filindeu
 *
 * The number is what the answer is worth. Other spellings come after an equals sign.
 */
export function parse(theme: ThemeId, text: string): Prompt[] {
  const prompts: Prompt[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("?")) {
      prompts.push({ id: normalize(line), theme, text: line.slice(1).trim(), answers: [] });
      continue;
    }
    const [, points, list] = /^(\d+)\s+(.+)$/.exec(line) ?? [];
    if (!points || !prompts.length) throw new Error(`Cannot read this line of questions: "${line}"`);
    prompts[prompts.length - 1].answers.push(...list.split(",").map(item => toAnswer(item, Number(points))));
  }
  return prompts;
}

export function toAnswer(item: string, points: number): Answer {
  const [label, ...aliases] = item.split("=").map(part => part.trim());
  return { id: normalize(label), label: label.charAt(0).toUpperCase() + label.slice(1), points, aliases };
}
