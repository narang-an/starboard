# Daily Games Leaderboard

A website where you paste the share text from daily puzzle games (Wordle, Connections, Krillion, TimeGuesser, and more) and see how you rank against your friends, both per game and overall.

> **Status:** M0–M3 done: parsers for Wordle, Connections and Krillion, accounts, saving scores, groups with invite links, and leaderboards. Stats and polish come next. See [PLAN.md](./PLAN.md) for the full design and roadmap.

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
| TimeGuesser  | *Not yet supported (needs share-text samples)* | Total points out of the maximum   |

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
| Tooling      | ESLint, npm                                 |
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

### Prerequisites

- Node.js 20+
- [Supabase CLI](https://supabase.com/docs/guides/cli) (from Milestone 2, for running the backend locally)

### Setup

```bash
git clone <repo-url>
cd leaderboard
npm install
npm run dev
```

Then open http://localhost:5173/submit and paste some share text.

You also need a Supabase project:

1. Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (the Supabase dashboard's **Connect** button shows both).
2. Link the Supabase CLI to your project and apply the migrations (one-time login and link; after that only `npm run db:push`):
   ```bash
   supabase login
   supabase link --project-ref <your-project-ref>   # asks for the database password
   npm run db:push
   ```

### Scripts

| Command              | Description                         |
|----------------------|-------------------------------------|
| `npm run dev`        | Start the dev server                |
| `npm run build`      | Type-check and build for production |
| `npm test`           | Run unit tests (Vitest)             |
| `npm run test:watch` | Run unit tests in watch mode        |
| `npm run typecheck`  | Type-check only                     |
| `npm run lint`       | Lint                                |
| `npm run db:push`    | Apply new migrations in `supabase/migrations/` to the linked Supabase project |

---

## Adding a game

1. Create `src/games/<game-id>/`.
2. Implement the `GamePlugin` interface from `src/games/types.ts`:
   ```ts
   export interface GamePlugin {
     id: string;                         // "wordle"
     name: string;                       // "Wordle"
     url: string;                        // link to the game
     icon: string;                       // emoji shown in the UI
     lowerIsBetter: boolean;             // for displaying raw scores
     headerPattern: RegExp;              // matches the first line of the share text
     parse(text: string): ParsedResult;  // puzzle id/date, raw score, details
     normalize(result: ParsedResult): number; // 0–100, higher is better
   }
   ```
   `headerPattern` is used both to detect the game and to split a paste containing several games.
3. Write `<game-id>.test.ts` next to it, using real share-text samples.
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
