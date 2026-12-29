# Starboard

```
  ########  ##########    ######    ########    ########      ######      ######    ########    ########
##              ##      ##      ##  ##      ##  ##      ##  ##      ##  ##      ##  ##      ##  ##      ##
  ######        ##      ##########  ########    ########    ##      ##  ##########  ########    ##      ##
        ##      ##      ##      ##  ##    ##    ##      ##  ##      ##  ##      ##  ##    ##    ##      ##
########        ##      ##      ##  ##      ##  ########      ######    ##      ##  ##      ##  ########
```

A daily puzzle leaderboard that looks like an arcade space shooter. Paste the share text from Wordle, Connections or Krillion and see how you rank against your friends, per game and overall.

![The leaderboard: six players' ships racing toward 100, under a row of ASCII aliens](docs/leaderboard.png)

> **Status:** accounts, score submission, history, groups with invite links, and leaderboards all work. Stats and more games come next. See [PLAN.md](./PLAN.md) for the design and roadmap.

---

## What it does

1. **Paste your results.** Copy the "Share" text a game gives you and paste it in, one game or several at once. Each game you paste gets locked on as a target.
2. **Check the preview.** The app works out the game, puzzle number and score before anything is saved.
3. **Fire.** Saving destroys the targets and takes you to today's leaderboard for the group you last viewed. A puzzle you already submitted is skipped, not counted twice.
4. **Race your friends.** Create a group and share its invite link. Each group ranks its members for **today**, **this month** (the calendar month) and **all time**.
5. **Look back.** The history page lists every score you've submitted, and lets you delete one.

![Adding scores: Wordle and Krillion locked on as targets, Connections already destroyed](docs/add-scores.png)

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

---

## Pages

| Path           | Page |
|----------------|------|
| `/`            | Title screen with login when signed out; paste box and today's targets when signed in |
| `/board`       | Opens the leaderboard for the group you last viewed |
| `/groups`      | Your groups, with player counts and your rank today; create or join a group |
| `/groups/:id`  | Leaderboard, filtered by game and period |
| `/history`     | Every score you've submitted |
| `/join/:code`  | Invite link landing page |

The leaderboard has two views. **Race** is a table where each player's ship flies toward 100. **Battle** puts every ship at the height of its score, and is available on tablets and computers. `?period=today|month|all` and `?view=battle` in the URL set the filters, so a view can be linked to.

---

## Scoring

Games score in different units, so every result is converted to 0–100:

| Game        | 0–100 score |
|-------------|-------------|
| Wordle      | 1 guess = 100, 2 = 90, 3 = 75, 4 = 60, 5 = 40, 6 = 20, failed = 0 |
| Connections | 100 minus 25 per mistake, failed = 0 |
| Krillion    | Total score out of the 700 maximum |

Players are ranked by average. For "overall", each game is averaged first and then those averages are averaged, so every game counts equally no matter how often it's played. Days you skip don't count against you, and tied players share a rank.

TimeGuesser is planned, but needs real share-text samples first.

---

## Design

- **Look:** ASCII sprites, a starfield and faint scanlines on near-black. Press Start 2P for headings and scores, VT323 for everything else.
- **Game colors:** Wordle green, Connections purple, Krillion orange.
- **Phones:** the menu becomes a bottom tab bar and the leaderboard stacks to fit without sideways scrolling.
- **Accessibility:** animations stop when the system's reduced motion setting is on, and ASCII art is hidden from screen readers.

| To change            | Edit |
|----------------------|------|
| App name             | `src/config.ts`, and the `<title>` in `index.html` (the logo redraws itself) |
| Colors, fonts, animations | `src/index.css` |
| Sprites and lettering | `src/lib/ascii.ts` |
| Game icons           | `src/components/GameIcon.tsx` |
| Game colors          | `src/lib/gameColor.ts` |
| Shared button, input and box styles | `src/components/ui.ts` |

---

## Tech stack

| Layer         | Choice |
|---------------|--------|
| Frontend      | React 19, TypeScript, Vite |
| Routing       | React Router |
| Data fetching | TanStack Query |
| Styling       | Tailwind CSS 4 |
| Backend       | Supabase (Postgres, Auth, Row Level Security) |
| Testing       | Vitest, React Testing Library |
| Tooling       | ESLint, npm |

---

## Project structure

```
leaderboard/
├── src/
│   ├── app/              # App shell: menu, tab bar, routes
│   ├── pages/            # Home, Group, Groups, History, Join
│   ├── components/       # Starfield, score readout, sprites, game icons, shared styles
│   ├── features/
│   │   ├── auth/         # Session and login form
│   │   ├── groups/       # Create, join and leave groups
│   │   ├── leaderboard/  # Race table and battle view
│   │   ├── scores/       # Save, load and delete scores
│   │   └── submit/       # Paste box, preview and firing
│   ├── games/            # One folder per game: parser, scoring, tests
│   ├── lib/              # Supabase client, dates, ranking, ASCII art
│   └── test/             # Test setup and Supabase mock
├── docs/                 # README screenshots (made-up players)
├── supabase/migrations/  # Database schema and access rules
├── PLAN.md
└── README.md
```

---

## Getting started

You need Node.js 20.19+ or 22.12+, a [Supabase](https://supabase.com) project, and the [Supabase CLI](https://supabase.com/docs/guides/cli).

1. Install:
   ```bash
   git clone https://github.com/narang-an/leaderboard.git
   cd leaderboard
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (the Supabase dashboard's **Connect** button shows both).
3. Link the CLI to your project and create the tables. Logging in and linking are one-time; after that, only `npm run db:push` is needed for new migrations.
   ```bash
   supabase login
   supabase link --project-ref <your-project-ref>   # asks for the database password
   npm run db:push
   ```
4. Run `npm run dev` and open http://localhost:5173.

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
     icon: string;                       // emoji
     lowerIsBetter: boolean;             // for displaying raw scores
     headerPattern: RegExp;              // matches the first line of the share text
     parse(text: string): ParsedResult;  // puzzle id/date, raw score, details
     normalize(result: ParsedResult): number; // 0–100, higher is better
   }
   ```
   `headerPattern` is used both to detect the game and to split a paste containing several games.
3. Write `<game-id>.test.ts` next to it, using real share-text samples.
4. Register the plugin in `src/games/registry.ts`.
5. Optionally, give it an ASCII icon in `src/components/GameIcon.tsx` and a color in `src/lib/gameColor.ts`. Without them it gets a plain ship and white text. The history page also has a `describe` function for showing raw scores nicely ("4/6", "1 mistake").

---

## Roadmap

Done: parsers, accounts, score submission, groups, leaderboards, and the arcade redesign.

Next:

- Stats: streaks, averages, charts and head-to-head records
- A minimum number of games to qualify for the monthly and all-time rankings
- Re-checking submitted scores on the server
- More games, starting with TimeGuesser
- Installable app and reminders

See [PLAN.md](./PLAN.md#9-milestones) for details.

---

## License

TBD
