import { numerical, question } from "./question-bank";
import type { Question } from "./types";

export interface PracticeTheme {
  label: string;
  /** Colour of the theme's planet. */
  color: string;
  description: string;
  questions: [topic: string, question: Question][];
}

export const practiceThemes = {
  geography: {
    label: "Geography",
    color: "#a0f4dc",
    description: "Capitals, countries and borders",
    questions: [
      ["Geography", question("What is the capital of France?", "Paris")],
      ["Geography", question("What is the largest country in South America by area?", "Brazil", { Brazil: ["Brasil"] })],
      ["Geography", question("Which country shares a land border with Germany?", "France|Austria|Netherlands|Switzerland|Poland|Denmark|Belgium|Czechia|Luxembourg", {
        Czechia: ["Czech Republic"], Netherlands: ["Holland"]
      })]
    ]
  },
  film: {
    label: "Film",
    color: "#f2aecc",
    description: "Characters, actors and big-screen favourites",
    questions: [
      ["Film", question("What kind of fish is Nemo in Finding Nemo?", "Clownfish")],
      ["Film", question("Who plays Harry Potter in the original film series?", "Daniel Radcliffe", { "Daniel Radcliffe": ["Radcliffe"] })],
      ["Film", question("Which actor stars as Peter Parker in a live-action Spider-Man film from 2002 through 2021?", "Tom Holland|Tobey Maguire|Andrew Garfield", {
        "Tom Holland": ["Holland"], "Tobey Maguire": ["Maguire"], "Andrew Garfield": ["Garfield"]
      })]
    ]
  },
  science: {
    label: "Science",
    color: "#c6afff",
    description: "Space, forces and the air around us",
    questions: [
      ["Science", question("Which planet is nicknamed the Red Planet?", "Mars")],
      ["Science", question("What force pulls falling objects toward Earth?", "Gravity", {
        Gravity: ["Gravitation", "Gravitational force"]
      })],
      ["Science", question("Which gas is more abundant than argon in Earth's dry atmosphere?", "Oxygen|Nitrogen", {
        Oxygen: ["O2"], Nitrogen: ["N2"]
      })]
    ]
  },
  sports: {
    label: "Sports",
    color: "#ffd39d",
    description: "Courts, leagues and Olympic hosts",
    questions: [
      ["Sports", question("What sport is played in the NBA?", "Basketball")],
      ["Sports", question("What surface are Wimbledon matches played on?", "Grass", {
        Grass: ["Grass court", "Grass courts", "Lawn"]
      })],
      ["Sports", question("Which country hosted a Summer Olympics from 2012 through 2024?", "France|United Kingdom|Japan|Brazil", {
        "United Kingdom": ["UK", "Great Britain", "Britain"], Brazil: ["Brasil"]
      })]
    ]
  },
  mixed: {
    label: "Mixed Trivia",
    color: "#91dff6",
    description: "A mix of numbers and music",
    questions: [
      ["Numbers", question("How many sides does a hexagon have?", ["6"], { "6": ["Six"] })],
      ["Music", question("Which band released the song 'Hey Jude'?", "The Beatles", { "The Beatles": ["Beatles"] })],
      ["Numbers", numerical("Which positive whole number, when squared, is greater than 10 and less than 50?", [4, 5, 6, 7])]
    ]
  }
} satisfies Record<string, PracticeTheme>;

export type PracticeThemeId = keyof typeof practiceThemes;
