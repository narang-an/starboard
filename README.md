# Daily Games Leaderboard

A website where you paste the share text from daily puzzle games (Wordle, Connections, Krillion, TimeGuesser, and more) and see how you rank against your friends, both per game and overall.

> **Status:** Planning. No application code yet. See [PLAN.md](./PLAN.md) for the full design and roadmap.

---

## What it does

1. **Paste your results.** Copy the "Share" text a game gives you and paste it in. You can paste several games at once.
2. **Automatic parsing.** The app works out which game each result came from, the puzzle number or date, and your score.
3. **Normalized scoring.** Every game is scored differently (guesses, mistakes, points, distance), so each result is converted to a common 0–100 scale. That makes scores comparable across games.
4. **Friend leaderboards.** Create or join a group with an invite link. Each group gets daily, weekly, monthly and all-time rankings, per game and overall.
5. **History and stats.** Streaks, averages, score distributions and head-to-head records.

### Example input

```
Wordle 1,284 3/6

⬛🟨⬛⬛⬛
🟩🟩⬛🟨⬛
🟩🟩🟩🟩🟩

Connections
Puzzle #512
🟨🟨🟨🟨
🟩🟪🟩🟩
🟩🟩🟩🟩
🟦🟦🟦🟦
🟪🟪🟪🟪
```

Both results are detected, parsed and previewed before you submit.

---

## Supported games (initial)

| Game         | Score parsed from               | Normalized score is based on      |
|--------------|---------------------------------|-----------------------------------|
| Wordle       | `Wordle 1,284 3/6`              | Guesses used (X/6 counts as a fail) |
| Connections  | Puzzle # and the color grid     | Mistakes made and groups solved   |
| Krillion     | `Krillion #166`, total score line, tier emoji grid | Total score out of the max (100 per answer) |
| TimeGuesser  | Share text *(format TBD)*       | Total points out of the maximum   |

Each game is a self-contained plugin (parser plus scorer), so adding a new game takes one file and a few test fixtures. See [Adding a game](#adding-a-game).

---

## Tech stack

| Layer        | Choice                                      |
|--------------|---------------------------------------------|
| Frontend     | React 18, TypeScript, Vite                  |
| Routing      | React Router                                |
| Data fetching| TanStack Query                              |
| Styling      | Tailwind CSS                                |
| Backend      | Supabase (Postgres, Auth, Row Level Security, Edge Functions) |
| Testing      | Vitest, React Testing Library, Playwright (e2e) |
| Tooling      | ESLint, Prettier, pnpm                      |
| Hosting      | Vercel or Netlify (frontend), Supabase (backend) |

---

## Project structure (planned)

```
leaderboard/
├── src/
│   ├── app/              # App shell, routes, providers
│   ├── pages/            # Route-level pages (Dashboard, Submit, Group, Profile)
│   ├── components/       # Shared UI components
│   ├── features/
│   │   ├── auth/
│   │   ├── submit/       # Paste box, parse preview, submission
│   │   ├── groups/       # Create/join groups, invites
│   │   └── leaderboard/  # Ranking tables, filters, charts
│   ├── games/            # One folder per game: parser, scorer, fixtures, tests
│   │   ├── wordle/
│   │   ├── connections/
│   │   ├── krillion/
│   │   ├── timeguesser/
│   │   ├── registry.ts   # List of all game plugins
│   │   └── types.ts      # GamePlugin interface
│   ├── lib/              # Supabase client, date utils, ranking math
│   └── types/            # Shared/generated DB types
├── supabase/
│   ├── migrations/       # SQL schema and RLS policies
│   └── functions/        # Edge functions (server-side parse/validate)
├── tests/e2e/
├── PLAN.md
└── README.md
```

---

## Getting started

> These steps apply once the project is scaffolded (Milestone 0 in PLAN.md).

### Prerequisites

- Node.js 20+
- pnpm (`npm i -g pnpm`)
- [Supabase CLI](https://supabase.com/docs/guides/cli) (for running the backend locally)

### Setup

```bash
git clone <repo-url>
cd leaderboard
pnpm install

# Start a local Supabase stack and apply migrations
supabase start
supabase db reset

# Configure environment
cp .env.example .env.local
# then fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

pnpm dev
```

### Scripts

| Command          | Description                    |
|------------------|--------------------------------|
| `pnpm dev`       | Start the dev server           |
| `pnpm build`     | Type-check and build for production |
| `pnpm test`      | Run unit tests (Vitest)        |
| `pnpm test:e2e`  | Run end-to-end tests (Playwright) |
| `pnpm lint`      | Lint and format check          |
| `pnpm db:types`  | Regenerate TypeScript types from the database schema |

---

## Adding a game

1. Create `src/games/<game-id>/`.
2. Implement the `GamePlugin` interface:
   ```ts
   export interface GamePlugin {
     id: string;                         // "wordle"
     name: string;                       // "Wordle"
     url: string;                        // link to the game
     detect(text: string): boolean;      // is this share text from this game?
     parse(text: string): ParsedResult;  // puzzle id/date, raw score, details
     normalize(result: ParsedResult): number; // 0–100, higher is better
   }
   ```
3. Add real share-text samples to `fixtures/` and write parser tests against them.
4. Register the plugin in `src/games/registry.ts`.

---

## Roadmap

See [PLAN.md](./PLAN.md#milestones). In short:

- **M0:** Scaffold (Vite, TS, Tailwind, Supabase, CI)
- **M1:** Parsers for the 4 launch games, with tests
- **M2:** Auth and score submission
- **M3:** Groups and leaderboards
- **M4:** Stats, history, polish
- **M5:** More games, PWA, notifications

---

## License

TBD
