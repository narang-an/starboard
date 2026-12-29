# Project Plan: Daily Games Leaderboard

## 1. Goals

- **Low-friction input:** paste share text and you're done. No manual score entry.
- **Fair comparison across games:** scores in different units are normalized so an "overall" ranking makes sense.
- **Social:** small friend groups with invite links, each with its own leaderboards.
- **Extensible:** adding a new game means adding one plugin folder.

### Non-goals (for now)

- Verifying that a result is real. This is a friends app and we trust the paste; the server only checks that the text parses.
- Playing the games inside the app.
- Native mobile apps (a responsive web app/PWA covers this).

---

## 2. User flows

1. **Sign up / log in:** magic link or Google OAuth (Supabase Auth). Pick a display name and avatar.
2. **Create a group:** name it and get a shareable invite link (`/join/<code>`).
3. **Join a group:** open the invite link, log in if needed, and you're added.
4. **Submit scores:**
   - Paste one or more results into a single textarea.
   - The client splits the text into blocks and runs every parser's `detect()` on each one.
   - A preview card shows each detected result (game, puzzle #, score, normalized score) or "unrecognized".
   - Submit saves the recognized results. Duplicates for the same game and puzzle are rejected, with an option to replace.
5. **View leaderboards:** pick a group, a game (or "Overall") and a time range (Today / Week / Month / All-time).
6. **Profile and stats:** per-game history chart, averages, streaks, distribution (e.g. Wordle guess histogram), head-to-head against a friend.

---

## 3. Architecture

```
┌────────────────────────────┐        ┌──────────────────────────────┐
│  React + TS (Vite SPA)     │        │  Supabase                    │
│                            │        │                              │
│  Paste box ──► games/*     │  HTTPS │  Auth (magic link / OAuth)   │
│   (parse + preview)        │ ─────► │  Edge Function: submit-scores│
│                            │        │   (re-parses with same code) │
│  TanStack Query cache      │ ◄───── │  Postgres + RLS              │
│  Leaderboard / Stats UI    │        │   views/RPCs for rankings    │
└────────────────────────────┘        └──────────────────────────────┘
```

**Why Supabase:** it gives us auth, Postgres, row-level security and serverless functions with almost no backend code, and it generates TypeScript types. Ranking queries suit SQL well (window functions).

**Shared parser code:** the `src/games/` modules are pure TypeScript with no DOM or React. The client uses them for instant preview, and the `submit-scores` Edge Function (Deno) imports the same modules to re-parse the raw text before inserting. Clients never send a score directly, only raw text, so the stored score always matches what the text says.

---

## 4. Data model

```sql
profiles (
  id            uuid pk references auth.users,
  display_name  text not null,
  avatar_url    text,
  timezone      text not null default 'America/New_York',
  created_at    timestamptz default now()
)

groups (
  id            uuid pk,
  name          text not null,
  invite_code   text unique not null,
  owner_id      uuid references profiles,
  created_at    timestamptz default now()
)

group_members (
  group_id      uuid references groups on delete cascade,
  user_id       uuid references profiles on delete cascade,
  role          text check (role in ('owner','member')) default 'member',
  joined_at     timestamptz default now(),
  primary key (group_id, user_id)
)

scores (
  id               uuid pk,
  user_id          uuid references profiles on delete cascade,
  game_id          text not null,          -- matches GamePlugin.id
  puzzle_key       text not null,          -- puzzle # or ISO date, per game
  puzzle_date      date not null,          -- calendar day the puzzle belongs to
  raw_text         text not null,
  raw_score        numeric not null,       -- game-native (guesses, points, …)
  normalized_score numeric not null check (normalized_score between 0 and 100),
  details          jsonb,                  -- grid, hard mode, mistakes, etc.
  submitted_at     timestamptz default now(),
  unique (user_id, game_id, puzzle_key)
)
```

Games themselves live in code (the plugin registry) rather than in a table, so a game's parser and its metadata can't drift apart.

**Groups instead of a friends graph:** the user said "friends", but groups with invite codes are simpler to build and fit how people actually share (a group chat). A user can belong to several groups. One-to-one friend requests can come later if anyone wants them.

**RLS policies (summary):**
- `profiles`: anyone authenticated can read; you can update only your own row.
- `scores`: you can read your own, plus those of users who share a group with you. Inserts go only through the Edge Function (service role).
- `groups` / `group_members`: members can read; joining goes through an RPC that checks the invite code.

---

## 5. Game plugins

```ts
// src/games/types.ts
export interface ParsedResult {
  gameId: string;
  puzzleKey: string;        // "1284" or "2026-12-28"
  puzzleDate: string;       // ISO date
  rawScore: number;
  solved: boolean;
  details: Record<string, unknown>;
}

export interface GamePlugin {
  id: string;
  name: string;
  url: string;
  icon: string;
  lowerIsBetter: boolean;   // for displaying raw scores
  detect(text: string): boolean;
  parse(text: string): ParsedResult;   // throws ParseError on bad input
  normalize(r: ParsedResult): number;  // 0–100, higher is better
}
```

### Launch games

| Game | Detection | Parse | Normalize (draft) |
|---|---|---|---|
| **Wordle** | `/^Wordle\s+[\d,]+\s+([1-6X])\/6(\*)?/m` | puzzle #, guesses, hard mode `*`, grid | `{1:100, 2:90, 3:75, 4:60, 5:40, 6:20, X:0}` |
| **Connections** | `Connections` + `Puzzle #\d+` | Count rows; a row of 4 matching colors is a solved group, anything else is a mistake | `solved ? 100 − 25 × mistakes : 0`, plus a small bonus for getting purple first |
| **Krillion** | `/^Krillion\s+#(\d+)/m` | puzzle #, total score (the number line), one tier emoji per answer (see below) | `total / 700 × 100` (7 questions × 100 max) |
| **TimeGuesser** | **Needs real share-text samples** | Total points (and per-round points if present) | `points / maxPoints × 100` |

> **Action item:** collect 5–10 real share-text samples per game (wins, losses, edge cases) before writing parsers. The TimeGuesser format still needs confirming. The samples become test fixtures.

### Krillion format

Sample share text:

```
Krillion #166 🦐
360

🏮🏮⬛🦑🦑🦑🫧
```

- **Line 1:** `Krillion #<puzzle>` followed by a 🦐. The shrimp is decorative and ignored.
- **Line 2:** the total Krillion score. This is `rawScore`.
- **Grid:** 7 emoji, one per question, each showing the rarity tier the answer scored:

| Emoji | Tier | Points |
|---|---|---|
| 🦐 | One in a Krillion | 100 |
| 🏮 | Deep Cut | 85 |
| 🦑 | Rare | 60 |
| 🐟 | Schooler | 30 |
| 🪝 (formerly 🤡) | Too Clever | 15 |
| 🫧 | Plankton | 10 |
| ⬛ (formerly ❌) | Miss | 0 |

**Parsing rules:**
- Split the grid with `Intl.Segmenter` (graphemes), not `split('')`, because these emoji are multi-byte and ⬛ and ❌ can carry a variation selector.
- Accept the old emoji (🤡, ❌) as well as the current ones.
- Store the per-answer tiers in `details.tiers` (e.g. `["deep_cut","deep_cut","miss","rare","rare","rare","plankton"]`) for stats such as "gems found".
- **Check:** the tile points should add up to the reported total (85+85+0+60+60+60+10 = 360). If they don't, trust the reported total and flag the result in `details.mismatch`.

- Expect exactly 7 tiles. If the count is different, still accept the result but flag it in `details.unexpectedLength`, in case the game changes format.

**Normalizing:** the maximum is 7 × 100 = 700, so the sample scores 360/700 ≈ 51. Because 🦐 answers are rare, a linear scale may be harsh; revisit once there is real group data (see open question 3).

### Mapping puzzle numbers to dates

Wordle and Connections number their puzzles from a known launch date (Wordle #0 was 2021-06-19; Connections #1 was 2023-06-12), so `puzzle_date = epoch + number`. Games that share a date use it directly. This lets us group results by day without trusting submission time.

### Splitting a multi-game paste

Split on blank lines that are followed by a line some plugin's `detect()` matches. Fallback: try each plugin's regex across the whole text and slice between match positions.

---

## 6. Ranking and scoring

All rankings are computed within a group, over a time window.

### Per-game ranking
- **Daily:** sort by `normalized_score` for that `puzzle_date`. Ties share a rank.
- **Over a period:** average `normalized_score` across the days the user played. Also show games played, and require a minimum number of plays (e.g. at least 50% of days) to qualify so one lucky day can't top the monthly board.

### Overall ranking (all games)
Two options, which can be toggled in the UI:

1. **Average normalized score (default):** the mean of the user's per-game averages over the period. Simple and easy to explain.
2. **Daily placement points:** for each game and day, rank group members and award points (e.g. 1st = N, 2nd = N−1, …; with N = group size). Sum over the period. This rewards beating your friends rather than raw performance, and naturally penalizes skipped days.

**Missed days:** in the default mode a missed day is ignored, but participation is shown. A group setting can make "missed = 0" instead, to reward consistency.

**Implementation:** Postgres views and RPCs (`get_leaderboard(group_id, game_id | null, from, to, mode)`) using window functions (`rank() over (partition by game_id, puzzle_date order by normalized_score desc)`). Cache on the client with TanStack Query.

---

## 7. Frontend

### Routes
| Path | Page |
|---|---|
| `/` | Title screen with login when signed out; paste box when signed in. Submitting goes to the last-viewed group's leaderboard for today. |
| `/groups` | List, create, join |
| `/groups/:id?period=today` | Arcade-style high score table with game, period and mode filters |
| `/board` | Redirects to the last-viewed group's leaderboard |
| `/history` | My scores, with delete |
| `/join/:code` | Invite landing |
| `/login`, `/submit` | Redirect to `/` |

**Visual style:** retro arcade space shooter: starfield, alien formations, a score readout across the top, games as targets. The leaderboard is a race view (ships flying toward 100), with a battle view on wider screens (`?view=battle`, ships at the height of their score). Press Start 2P for headings and scores, VT323 for everything else, near-black background with flat green / cyan / coral, notched pixel frames, faint scanlines. ASCII art (sprites, block lettering, race trails, power bars) comes from `src/lib/ascii.ts`; game icons are in `src/components/GameIcon.tsx`. Colors are Tailwind theme tokens in `src/index.css`; shared class strings live in `src/components/ui.ts`. On phones the menu becomes a bottom tab bar.

### Key components
- `PasteBox`: textarea with live parse preview (debounced).
- `ParsedResultCard`: game icon, puzzle #, raw and normalized score, error state.
- `LeaderboardTable`: rank, avatar, name, score, games played, trend arrow.
- `GameFilter`, `PeriodFilter`, `ScoringModeToggle`.
- `TodayChecklist`: which games you've submitted today.
- `StatsCharts`: history line chart and distribution bars (Recharts).

### State
- Server state: TanStack Query, with hooks per resource (`useLeaderboard`, `useSubmitScores`, …).
- Auth/session: a React context around the Supabase client.
- No global client store is needed at first.

---

## 8. Testing

- **Parsers (most important):** a Vitest fixture-driven test per game: every sample in `fixtures/*.txt` maps to an expected `ParsedResult`. Include malformed input, extra whitespace, iOS vs Android emoji, and pasted chat prefixes.
- **Ranking math:** unit tests on the pure TS helpers, and SQL tests via `supabase test db` (pgTAP) for the RPCs.
- **Components:** React Testing Library for PasteBox and LeaderboardTable.
- **E2E:** Playwright happy path: sign up, create group, paste scores, see leaderboard.
- **CI:** GitHub Actions runs lint, typecheck, unit tests and build on every PR.

---

## 9. Milestones

### M0: Scaffold ✅ (CI and Supabase setup moved to M2)
- Vite + React + TS, Tailwind, ESLint, Vitest

### M1: Parsers ✅ (TimeGuesser pending samples)
- `GamePlugin` interface and registry
- Wordle, Connections, Krillion parsers with tests
- Multi-paste splitter (`parsePaste`)
- A standalone `/submit` page that parses and previews locally

### M2: Auth and submission ✅
- Hosted Supabase project, `.env.example`
- Email and password sign-in (magic link and Google later)
- Profiles, created automatically on sign-up
- `scores` table with RLS; the browser inserts parsed scores directly for now
- Duplicate handling, "My scores" history page with delete
- Still to do: GitHub Actions CI; `submit-scores` Edge Function that re-parses on the server

### M3: Groups and leaderboards ✅
- Groups, invite codes, join flow (`create_group` / `join_group` / `leave_group` database functions)
- Group members can read each other's scores (RLS)
- Rankings computed in TypeScript (`src/lib/ranking.ts`) rather than a SQL RPC: friend groups are small, and pure TS is easy to unit-test. Move to SQL if groups or history get large.
- Leaderboard page with game / period / scoring-mode filters; dashboard with today's checklist and group snapshots
- Not done yet: a minimum-plays threshold for period rankings, and the "missed day = 0" group setting

### M4: Stats and polish
- Profile stats, charts, streaks, head-to-head
- Empty states, loading skeletons, mobile layout, dark mode
- Deploy (Vercel + Supabase cloud)

### M5: Nice-to-haves
- More games (Strands, Mini Crossword, Framed, Globle, …)
- PWA install and "you haven't played today" push reminders
- Share-to-app on mobile (Web Share Target API) so results go straight from the game into the site
- Weekly recap and badges
- Per-group custom game lists and scoring weights

---

## 10. Open questions

1. **TimeGuesser format:** need real share-text samples.
1a. ~~**Krillion dates**~~: resolved; #166 was 2026-12-28.
2. **Timezone of the "day":** use each game's own puzzle numbering where possible; otherwise the user's profile timezone.
3. **Normalization curves:** the draft Wordle and Connections curves above are guesses. Revisit them with real data so no game dominates the overall ranking.
4. **Edits and deletes:** should users be able to delete or replace a submission after the day ends?
5. **Privacy:** should profiles and scores be visible only within shared groups (current plan), or are public profiles wanted?
