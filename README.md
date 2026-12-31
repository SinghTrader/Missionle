# Missionle

A free daily space quiz: five questions, five jumps. How far from Home Base can you land?
Live at [missionle.app](https://www.missionle.app).

Built with Next.js, React and TypeScript, and exported as a static site. There is no server and no
account: progress lives in the player's browser.

## Development

```sh
npm install
npm run dev      # http://localhost:3000
npm test         # mission and answer rules
npm run lint
npm run build    # static site in out/
```

## Where things live

| Path | What it does |
| --- | --- |
| `app/` | One folder per page: home, `play`, `practice`, `archive`, `privacy` |
| `components/flight/` | A running mission: question, map, report. `use-flight.ts` holds its state |
| `components/deck/` | The screens around a mission: daily, practice picker, archive list |
| `lib/missions/` | The game rules, without any browser code. Questions are in `question-bank.ts` |
| `lib/map/` | Canvas drawing for the star map |
| `lib/browser/` | Saved progress and the clock |
| `styles/` | Plain CSS, one file per part of the site |

## Changing questions

The date decides which questions come up, and saved flights only store answer ids. Adding, removing or
reordering questions or answers therefore changes missions people have already played.
`tests/missions.test.ts` fails when that happens. To add new questions safely, create a new bank with a
future start date, the way `currentBank` took over from `launchBank`.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes `out/` to GitHub
Pages. This needs **Settings → Pages → Source** set to **GitHub Actions**.
