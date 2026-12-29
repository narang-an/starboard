import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { buttonClass, cardClass } from '../components/ui';
import { useAuth } from '../features/auth/AuthContext';
import { useGroup, useMyGroups } from '../features/groups/hooks';
import { useMembersScores } from '../features/leaderboard/hooks';
import { useMyScores } from '../features/scores/hooks';
import { GAMES } from '../games/registry';
import { todayLocal } from '../lib/dates';
import { rankGroup } from '../lib/ranking';

export function HomePage() {
  const { user } = useAuth();
  return user ? <Dashboard /> : <Welcome />;
}

function Welcome() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Compare your daily game scores with friends</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Paste the share text from any supported game, join a group with your friends, and see who's on top.
      </p>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {GAMES.map((g) => (
          <li key={g.id} className={cardClass}>
            <span className="mr-2 text-xl">{g.icon}</span>
            <span className="font-medium">{g.name}</span>
          </li>
        ))}
      </ul>
      <div className="flex gap-3">
        <Link to="/login" className={buttonClass}>
          Sign in
        </Link>
        <Link to="/submit" className="px-4 py-2 font-medium underline">
          Try pasting a score
        </Link>
      </div>
    </div>
  );
}

function Dashboard() {
  const today = todayLocal();
  const { data: myScores } = useMyScores();
  const { data: groups } = useMyGroups();
  const doneToday = new Set(myScores?.filter((s) => s.puzzle_date === today).map((s) => s.game_id));

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="flex items-center">
          <h1 className="mr-auto text-2xl font-bold">Today</h1>
          <Link to="/submit" className={buttonClass}>
            Paste scores
          </Link>
        </div>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {GAMES.map((g) => {
            const done = doneToday.has(g.id);
            return (
              <li key={g.id} className={`${cardClass} flex items-center gap-2`}>
                <span className="text-xl">{g.icon}</span>
                <span className="mr-auto font-medium">{g.name}</span>
                <span className={done ? 'text-green-600' : 'text-zinc-400'}>
                  {done ? '✓ Done' : 'Not yet'}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Your groups today</h2>
        {groups?.length === 0 && (
          <p className="text-zinc-600 dark:text-zinc-400">
            <Link to="/groups" className="underline">
              Create or join a group
            </Link>{' '}
            to compare with friends.
          </p>
        )}
        <ul className="grid gap-3 sm:grid-cols-2">
          {groups?.map((g) => (
            <GroupSnapshot key={g.id} groupId={g.id} today={today} />
          ))}
        </ul>
      </section>
    </div>
  );
}

function GroupSnapshot({ groupId, today }: { groupId: string; today: string }) {
  const { data: group } = useGroup(groupId);
  const memberIds = useMemo(() => group?.members.map((m) => m.user_id) ?? [], [group]);
  const { data: scores } = useMembersScores(groupId, memberIds, today);
  const top = useMemo(
    () =>
      rankGroup(scores ?? [], memberIds, { gameId: null, mode: 'average' })
        .filter((s) => s.rank !== null)
        .slice(0, 3),
    [scores, memberIds],
  );
  const names = new Map(group?.members.map((m) => [m.user_id, m.display_name]) ?? []);

  return (
    <li>
      <Link to={`/groups/${groupId}`} className={`${cardClass} block space-y-2 hover:border-zinc-400`}>
        <div className="font-semibold">{group?.name ?? '…'}</div>
        {top.length === 0 ? (
          <p className="text-sm text-zinc-500">No scores yet today.</p>
        ) : (
          <ol className="space-y-1 text-sm">
            {top.map((s) => (
              <li key={s.userId} className="flex">
                <span className="w-6 tabular-nums">{s.rank}.</span>
                <span className="mr-auto">{names.get(s.userId)}</span>
                <span className="font-medium tabular-nums">{s.score?.toFixed(1)}</span>
              </li>
            ))}
          </ol>
        )}
      </Link>
    </li>
  );
}
