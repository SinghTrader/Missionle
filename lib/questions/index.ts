import type { Prompt, ThemeId } from "../game/types";
import { food } from "./food";
import { life } from "./life";
import { nature } from "./nature";
import { science } from "./science";
import { screen } from "./screen";
import { sport } from "./sport";
import { world } from "./world";

export const QUESTIONS: Record<ThemeId, Prompt[]> = { world, food, nature, science, screen, sport, life };
