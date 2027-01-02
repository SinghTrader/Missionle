# Missionle

A free daily space quiz: five questions, five jumps. How far from Home Base can you land?
Live at [missionle.app](https://www.missionle.app).

Built with Next.js, React, TypeScript and [Motion](https://motion.dev), and exported as a static site. There is no server and no
account: progress lives in the player's browser.

## Development

```sh
npm install
npm run dev      # http://localhost:3000
npm test         # mission and answer rules
npm run lint
npm run build    # static site in out/
```

## Database

`lib/browser/supabase.ts` connects to Supabase straight from the browser. Copy `.env.example` to
`.env.local` and fill in the project URL and the publishable key. For the live site, set the same two names
under **Settings → Secrets and variables → Actions → Variables**.

The publishable key is visible to every visitor. Turn on row level security for every table, and never use a
secret key in this project. No page uses the database yet: progress is still saved in the browser.

## Where things live

| Path | What it does |
| --- | --- |
| `app/` | One folder per page: home, `play`, `practice`, `archive`, `privacy` |
| `components/flight/` | A running mission: question, map, report. `use-flight.ts` holds its state |
| `components/deck/` | The screens around a mission: daily, practice picker, archive list |
| `components/motion/` | Shared animated parts: turning planets, numbers that count up |
| `app/template.tsx` | The jump between pages |
| `lib/missions/` | The game rules, without any browser code. Questions are in `question-bank.ts` |
| `lib/map/` | Canvas drawing: the star map, the flight, the planets and the front page route |
| `lib/motion.ts` | The timing every animation shares |
| `lib/browser/` | Saved progress, the clock and the database client |
| `styles/` | Plain CSS, one file per part of the site |

## Animation

A jump is the heart of the game. `star-chart.ts` flies the ship and reports back to React, which hides the
question, moves the distance along and calls out the landing. Players who ask their device for less motion get
the same information without the movement, so check new animations with that setting on.

## Changing questions

The date decides which questions come up, and saved flights only store answer ids. Adding, removing or
reordering questions or answers therefore changes missions people have already played.
`tests/missions.test.ts` fails when that happens. To add new questions safely, create a new bank with a
future start date, the way `currentBank` took over from `launchBank`.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes `out/` to GitHub
Pages. This needs **Settings → Pages → Source** set to **GitHub Actions**.
