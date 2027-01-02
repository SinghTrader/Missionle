# Missionle

A free daily word game in space. You get seven questions, like “Name a type of pasta”, and 25 seconds for each.
Any right answer launches your rocket, but the rarer your answer, the further it flies.
Live at [missionle.app](https://www.missionle.app).

Built with Next.js, React, TypeScript and [Motion](https://motion.dev), and exported as a static site. All art is
drawn by code on a canvas and all sounds are made by code, so there is almost nothing to download.

## Development

```sh
npm install
npm run dev        # http://localhost:3000
npm test           # questions, schedule and scoring
npm run lint
npm run typecheck
npm run build      # static site in out/
```

The game works without a database. To see how other players did, copy `.env.example` to `.env.local` and fill in
the two Supabase values.

## The game

| Points | Name | Meaning |
| --- | --- | --- |
| 10 | Space Junk | what almost everybody says |
| 15 | Satellite | the joke answer, one or two for each question |
| 30 | Moon | well known |
| 60 | Comet | you have to think for a moment |
| 85 | Black Hole | hardly anybody gets here |
| 100 | Supernova | the one best answer |

One point is ten light-years. The ways to play:

- **Today**: the same seven questions for everybody, one from each theme. A new mission starts at midnight UTC.
- **Archive**: every earlier mission. These do not count for the streak.
- **Themes** and **Unlimited**: new questions every time. They never use a question from the daily missions of
  this week.

## Questions

They are in `lib/questions/`, one file for each theme, in plain text:

```
? Name a type of pasta
10 spaghetti, macaroni
60 orzo = risoni
100 su filindeu
```

The number is the score. Names after `=` are other ways to write the same answer. Capitals, accents, spaces, plurals
and small typing mistakes are handled by `lib/game/answers.ts`.

**Adding questions after the release.** The date decides which questions come up, so add new ones like this, or
missions that people have already played will change:

1. Put the new questions at the **end** of their theme.
2. Add a season to `SEASONS` in `lib/game/schedule.ts` with a day in the future and the new number of questions in
   every theme.

`npm test` fails when an old mission changes, when a question has no 100-point answer, or when an answer is in the
list twice. Adding an answer to an existing question is always safe.

### Where the points come from

The points are not a guess. A model learned from a survey in which people named as many fruits, birds or jobs as they
could, and calculates how likely it is that somebody gives an answer. That is combined with points given by hand.
`tools/rarity/` has the programs, the sources and how well it works. The points use the
[category production norms of Banks & Connell (2022)](https://doi.org/10.3758/s13428-021-01787-z), licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Where things live

| Path | What it does |
| --- | --- |
| `app/` | One folder for each page |
| `components/shell.tsx` | What surrounds every page: the sky, the menu and the running mission |
| `components/game/` | A running mission, from the first question to the results |
| `components/pages/` | Home, archive, themes and unlimited |
| `lib/game/` | The rules, without any browser code |
| `lib/questions/` | All questions and answers |
| `lib/world/` | The sky: rocket, planets, launch pad and camera, drawn on a canvas |
| `lib/browser/` | The running game, saved progress, settings, sound and the database |
| `styles/` | Plain CSS |
| `supabase/migrations/` | The database |
| `tools/rarity/` | Calculates how rare every answer is. Not part of the website |

Players who ask their device for less motion, or who turn on “Calm flight”, get no shaking and no long camera moves.
Check new animations with that setting on.

## Database

Supabase only stores what is needed to compare players on a daily mission: a random number for each browser, the
score, and how often each answer was given. The browser cannot read or write the tables. It can only call the function
`log_flight`, which checks everything and returns totals. To use another Supabase project, run the file in
`supabase/migrations/` there.

The publishable key is visible to every visitor. Never use a secret key in this project.

## Deployment

GitHub Pages shows the files in the main folder of `main`. That is why the built site is there, next to the code:
`_next/`, `.nojekyll`, `CNAME`, `sitemap.xml`, the `.html`, `.txt` and `.png` files, and a folder for each page. Do not
change those by hand. To put a change online:

1. Make sure that `.env.local` has the two Supabase variables from `.env.example`.
2. Run `npm run site`. It builds the site and replaces those files.
3. Commit everything and push it to `main`. The site follows within a few minutes.

It can be easier. Choose **GitHub Actions** in **Settings → Pages → Source**. From then on `.github/workflows/deploy.yml`
builds and publishes every change in `main` by itself, and the built files in the main folder can be deleted. The two
Supabase variables for that are already in **Settings → Secrets and variables → Actions → Variables**.
